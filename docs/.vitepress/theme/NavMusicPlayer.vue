<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  activeDrag,
  awaitingGesture,
  beginSeek,
  chestOpen,
  chestPeekOpen,
  commitSeek,
  currentTime,
  currentTrack,
  duration,
  effectiveBgmMuted,
  ejectDiscToChest,
  emitScrubImpulse,
  hasDiscInJukebox,
  initMcAudio,
  insertTrackFromChest,
  isMuted,
  isPlaying,
  isSeeking,
  jukeboxDiscHidden,
  jukeboxDropOver,
  jukeboxLandPulse,
  MC_TRACKS,
  nextTrackAnimated,
  prevTrackAnimated,
  scrubImpulse,
  toggleChest,
  togglePlay,
  trackIndex,
  updateSeekPreview,
  volume,
} from './mcAudioState'
import { playMcChestSound, playMcClickSound } from './mcSound'

defineProps<{
  variant?: 'nav' | 'screen'
}>()

const { lang } = useData()
const isEn = computed(() => lang.value.toLowerCase().startsWith('en'))

const playerRef = ref<HTMLElement | null>(null)
const progressTrackRef = ref<HTMLElement | null>(null)
const localDraggingSeek = ref(false)

// ── 唱盘物理旋转状态（支持正常顺时针匀速 + 进度条前拉顺时针加速 / 后拉逆时针倒转） ──
const BASE_SPIN_DEG_PER_SEC = 150 // 原版 2.4s/圈 顺时针匀速
const discAngle = ref(0)
const scrubDir = ref<-1 | 0 | 1>(0)

let spinVelocity = 0
let rafId: number | null = null
let lastFrameTs = 0
let lastSeekRatio = 0
let seekMoved = false
let reducedMotion = false

// 预加载当前唱片贴图，确保从顶栏唱片机直接拖出时鼠标下始终显示原版唱片图标
let preloadedDiscImg: HTMLImageElement | null = null

watch(
  () => currentTrack.value?.icon,
  (src) => {
    if (typeof Image === 'undefined' || !src) {
      preloadedDiscImg = null
      return
    }
    const img = new Image()
    img.width = 32
    img.height = 32
    img.src = src
    preloadedDiscImg = img
  },
  { immediate: true },
)

const spinning = computed(() => hasDiscInJukebox.value && isPlaying.value && !effectiveBgmMuted.value)
const isDraggingFromChest = computed(() => activeDrag.value?.kind === 'chest')
const canSeek = computed(() => hasDiscInJukebox.value && duration.value > 0)

const progressPct = computed(() => {
  if (!hasDiscInJukebox.value || duration.value <= 0) return 0
  return Math.max(0, Math.min(100, (currentTime.value / duration.value) * 100))
})

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00'
  const total = Math.floor(sec)
  const mins = Math.floor(total / 60)
  const secs = total % 60
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`
}

const timeDisplay = computed(() => {
  if (!hasDiscInJukebox.value || duration.value <= 0) return '--:--'
  return `${formatTime(currentTime.value)}/${formatTime(duration.value)}`
})

function stopSpinLoop() {
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId)
    rafId = null
  }
  lastFrameTs = 0
}

function startSpinLoop() {
  if (typeof window === 'undefined' || reducedMotion || rafId !== null) return
  lastFrameTs = performance.now()
  const tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTs) / 1000))
    lastFrameTs = now

    const targetVel = spinning.value && !isSeeking.value ? BASE_SPIN_DEG_PER_SEC : 0
    const decayRate = isSeeking.value ? 7.5 : 5.4
    spinVelocity += (targetVel - spinVelocity) * (1 - Math.exp(-dt * decayRate))

    discAngle.value = (discAngle.value + spinVelocity * dt) % 360000

    if (spinVelocity > 250) {
      scrubDir.value = 1
    } else if (spinVelocity < -100) {
      scrubDir.value = -1
    } else {
      scrubDir.value = 0
    }

    const shouldKeepRunning =
      spinning.value || isSeeking.value || Math.abs(spinVelocity - targetVel) > 1.2
    if (shouldKeepRunning) {
      rafId = window.requestAnimationFrame(tick)
    } else {
      spinVelocity = targetVel
      scrubDir.value = 0
      rafId = null
      lastFrameTs = 0
    }
  }
  rafId = window.requestAnimationFrame(tick)
}

watch(
  () => [spinning.value, isSeeking.value],
  ([isSpin, seeking]) => {
    if (isSpin || seeking) {
      startSpinLoop()
    }
  },
)

watch(
  () => scrubImpulse.value,
  (imp) => {
    if (!imp || imp.seq === 0 || reducedMotion) return
    discAngle.value = (discAngle.value + imp.deltaDeg) % 360000
    // 叠加瞬时角速度，同时限幅确保顺时针快进与逆时针倒转清晰可见
    if (imp.boostVel > 0) {
      spinVelocity = Math.min(1480, Math.max(spinVelocity, BASE_SPIN_DEG_PER_SEC) + imp.boostVel * 0.65)
      scrubDir.value = 1
    } else if (imp.boostVel < 0) {
      spinVelocity = Math.max(-1480, Math.min(spinVelocity, 0) + imp.boostVel * 0.65)
      scrubDir.value = -1
    }
    startSpinLoop()
  },
)

onMounted(() => {
  initMcAudio()
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  if (spinning.value) {
    startSpinLoop()
  }
})

onUnmounted(() => {
  stopSpinLoop()
})

const statusLabel = computed(() => {
  if (!hasDiscInJukebox.value) return isEn.value ? 'Empty' : '空槽'
  if (isMuted.value) return isEn.value ? 'Muted' : '全局静音'
  if (volume.value === 0) return isEn.value ? 'BGM 0%' : '音乐静音'
  if (isPlaying.value) return isEn.value ? 'Playing' : '正在播放'
  if (awaitingGesture.value) return isEn.value ? 'Click to play' : '点击起播'
  return isEn.value ? 'Paused' : '已暂停'
})

const displayTitle = computed(() => currentTrack.value?.title || (isEn.value ? 'No Disc' : '未放入唱片'))
const displayArtist = computed(() => currentTrack.value?.artist || (isEn.value ? 'Drag a disc' : '拖入唱片播放'))
const trackAccent = computed(() => currentTrack.value?.accent || '#8c6a4a')
const trackCounter = computed(() =>
  hasDiscInJukebox.value ? `${trackIndex.value + 1}/${MC_TRACKS.length}` : `0/${MC_TRACKS.length}`,
)

const playBtnTitle = computed(() => {
  if (!hasDiscInJukebox.value) {
    return isEn.value
      ? 'Drag a disc from the chest here, or click to insert & play'
      : '将下方箱子里的唱片拖入此处，或点击放入播放'
  }
  return isPlaying.value
    ? isEn.value
      ? 'Click to pause, or drag the disc out to return it to the chest'
      : '点击暂停，或将唱片拖出唱片机放回箱子'
    : isEn.value
      ? 'Click to resume, or drag the disc out to return it to the chest'
      : '点击继续播放，或将唱片拖出唱片机放回箱子'
})

const onToggleChest = () => {
  const next = !chestOpen.value
  toggleChest(next)
  playMcChestSound(next ? 'open' : 'close')
}

// ── 播放进度条拖拽 / 点击跳转 + 唱片顺逆加速联动 ──
function getRatioFromClientX(clientX: number, el: HTMLElement | null): number {
  if (!el) return 0
  const rect = el.getBoundingClientRect()
  if (rect.width <= 0) return 0
  return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
}

const onSeekPointerDown = (e: PointerEvent) => {
  if (!canSeek.value) return
  const el = (e.currentTarget as HTMLElement) || progressTrackRef.value
  if (!el) return
  e.preventDefault()
  e.stopPropagation()

  const prevRatio = duration.value > 0 ? currentTime.value / duration.value : 0
  const nextRatio = getRatioFromClientX(e.clientX, el)

  localDraggingSeek.value = true
  seekMoved = false
  lastSeekRatio = nextRatio
  beginSeek()

  try {
    el.setPointerCapture(e.pointerId)
  } catch {
    // 忽略不支持 pointer capture 的环境
  }

  const jumpDelta = nextRatio - prevRatio
  if (Math.abs(jumpDelta) > 0.008) {
    const dir = jumpDelta > 0 ? 1 : -1
    const burst = 580 + Math.min(820, Math.abs(jumpDelta) * 1800)
    emitScrubImpulse(jumpDelta * 720, dir * burst)
  }
  updateSeekPreview(nextRatio * duration.value)
}

const onSeekPointerMove = (e: PointerEvent) => {
  if (!localDraggingSeek.value || !canSeek.value) return
  const el = (e.currentTarget as HTMLElement) || progressTrackRef.value
  const nextRatio = getRatioFromClientX(e.clientX, el)
  const deltaRatio = nextRatio - lastSeekRatio
  if (Math.abs(deltaRatio) > 0.0005) {
    seekMoved = true
    const instantDeg = deltaRatio * 1440
    const vel = Math.max(-1350, Math.min(1350, deltaRatio * 32000))
    emitScrubImpulse(instantDeg, vel)
    lastSeekRatio = nextRatio
    updateSeekPreview(nextRatio * duration.value)
  }
}

const onSeekPointerUp = (e: PointerEvent) => {
  if (!localDraggingSeek.value) return
  const el = (e.currentTarget as HTMLElement) || progressTrackRef.value
  const finalRatio = getRatioFromClientX(e.clientX, el)
  localDraggingSeek.value = false
  try {
    el?.releasePointerCapture(e.pointerId)
  } catch {
    // 忽略
  }
  if (canSeek.value) {
    commitSeek(finalRatio * duration.value)
    if (!seekMoved) {
      playMcClickSound()
    }
  } else {
    commitSeek(0)
  }
}

const onSeekStep = (deltaSec: number) => {
  if (!canSeek.value) return
  const target = Math.max(0, Math.min(duration.value, currentTime.value + deltaSec))
  const dir = deltaSec >= 0 ? 1 : -1
  emitScrubImpulse(dir * 65, dir * 820)
  commitSeek(target)
}

// ── 顶栏唱片机拖放：接收箱子拖来的唱片，并支持直接拖出唱片取出暂停 ──
const onDragOverPlayer = (e: DragEvent) => {
  if (activeDrag.value?.kind !== 'chest') return
  e.preventDefault()
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
  jukeboxDropOver.value = true
}

const onDragLeavePlayer = (e: DragEvent) => {
  const related = e.relatedTarget
  if (related instanceof Node && playerRef.value?.contains(related)) return
  jukeboxDropOver.value = false
}

const onDropOnPlayer = (e: DragEvent) => {
  const src = activeDrag.value
  jukeboxDropOver.value = false
  if (!src || src.kind !== 'chest') return
  e.preventDefault()
  src.handled = true
  activeDrag.value = null
  playMcClickSound()
  insertTrackFromChest(src.trackId)
}

const onDragStartJukebox = (e: DragEvent) => {
  if (!currentTrack.value) {
    e.preventDefault()
    return
  }
  activeDrag.value = { kind: 'jukebox', trackId: currentTrack.value.id, handled: false }
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', `jukebox:${currentTrack.value.id}`)
    if (preloadedDiscImg && preloadedDiscImg.complete) {
      e.dataTransfer.setDragImage(preloadedDiscImg, 16, 16)
    }
  }
}

const onDragEndJukebox = (e: DragEvent) => {
  const drag = activeDrag.value
  activeDrag.value = null
  jukeboxDropOver.value = false

  if (!drag || drag.kind !== 'jukebox' || drag.handled) return

  // 单纯拖出顶栏唱片机范围后松手：唱片自动归回箱子并暂停播放
  const rect = playerRef.value?.getBoundingClientRect()
  if (!rect) return
  const pad = 10
  const outside =
    e.clientX < rect.left - pad ||
    e.clientX > rect.right + pad ||
    e.clientY < rect.top - pad ||
    e.clientY > rect.bottom + pad
  if (outside && (e.clientX !== 0 || e.clientY !== 0)) {
    playMcClickSound()
    ejectDiscToChest()
  }
}
</script>

<template>
  <div
    class="mc-music-cluster"
    :class="[variant === 'screen' ? 'is-screen' : 'is-nav']"
  >
    <div
      ref="playerRef"
      class="mc-music-player"
      :class="[
        variant === 'screen' ? 'is-screen' : 'is-nav',
        {
          'is-playing': spinning,
          'is-awaiting': hasDiscInJukebox && awaitingGesture && !effectiveBgmMuted,
          'is-muted': effectiveBgmMuted,
          'is-empty': !hasDiscInJukebox,
          'is-seeking': localDraggingSeek || isSeeking,
          'is-scrub-fwd': scrubDir === 1,
          'is-scrub-rev': scrubDir === -1,
          'is-drag-ready': isDraggingFromChest,
          'is-drop-target': jukeboxDropOver,
        },
      ]"
      :style="{ '--disc-accent': trackAccent }"
      role="region"
      :aria-label="isEn ? 'Minecraft Jukebox Player' : 'Minecraft 唱片机播放器'"
      @dragover="onDragOverPlayer"
      @dragleave="onDragLeavePlayer"
      @drop="onDropOnPlayer"
    >
      <!-- 左侧通高放大版俯视 MC 唱片机顶面 -->
      <button
        type="button"
        class="mc-jukebox-btn"
        :class="{ 'is-draggable': !!currentTrack }"
        :draggable="!!currentTrack"
        :title="
          isEn
            ? `${displayTitle} — ${displayArtist} (${trackCounter} · ${statusLabel})\n${playBtnTitle}`
            : `${displayTitle} — ${displayArtist}（${trackCounter} · ${statusLabel}）\n${playBtnTitle}`
        "
        :aria-label="playBtnTitle"
        :aria-pressed="isPlaying"
        @click="togglePlay"
        @dragstart="onDragStartJukebox"
        @dragend="onDragEndJukebox"
      >
        <span class="mc-jukebox-notes" aria-hidden="true">
          <span class="mc-note-p p1"></span>
          <span class="mc-note-p p2"></span>
          <span class="mc-note-p p3"></span>
        </span>

        <!-- 俯视原版 MC 唱片机顶面（有唱片时嵌像素黑胶旋转唱盘 + 唱针；空槽或切碟飞行途中露出原版木顶与插槽） -->
        <span
          class="mc-jukebox-deck"
          :class="{ 'is-land-pulse': jukeboxLandPulse }"
          aria-hidden="true"
        >
          <span v-if="currentTrack && !jukeboxDiscHidden" class="mc-jukebox-well">
            <svg
              class="mc-turntable-vinyl"
              :style="{ transform: `rotate(${discAngle.toFixed(1)}deg)` }"
              viewBox="0 0 16 16"
              width="28"
              height="28"
              shape-rendering="crispEdges"
            >
              <path
                :fill="currentTrack.vinyl"
                d="M5 1h6v1h2v1h1v2h1v6h-1v2h-1v1h-2v1H5v-1H3v-1H2v-2H1V5h1V3h1V2h2V1z"
              />
              <path
                fill="rgba(0,0,0,0.42)"
                d="M5 1h6v1H5zM5 14h6v1H5zM1 5h1v6H1zM14 5h1v6h-1zM3 2h2v1H3zM11 2h2v1h-2zM2 3h1v2H2zM13 3h1v2h-1zM2 11h1v2H2zM13 11h1v2h-1zM3 13h2v1H3zM11 13h2v1h-2z"
              />
              <path
                fill="rgba(255,255,255,0.34)"
                d="M4 3h2v1H4zM3 4h1v2H3zM10 12h2v1h-2zM12 10h1v2h-1z"
              />
              <path
                fill="rgba(255,255,255,0.16)"
                d="M5 4h1v1H5zM10 11h1v1h-1zM11 4h1v1h-1zM4 11h1v1H4z"
              />
              <path
                v-if="currentTrack.broken"
                fill="#120b08"
                d="M9 1h3v2h-1v2h-1V3H9V1zM12 7h3v2h-2v1h-1V7z"
              />
              <rect x="6" y="6" width="4" height="4" :fill="currentTrack.label1" />
              <rect x="6" y="8" width="2" height="2" :fill="currentTrack.label2" />
              <rect x="8" y="6" width="2" height="2" :fill="currentTrack.label2" />
              <rect x="7" y="7" width="2" height="2" fill="#171412" />
              <rect x="7" y="7" width="1" height="1" fill="rgba(255,255,255,0.35)" />
            </svg>
          </span>

          <svg
            v-if="currentTrack && !jukeboxDiscHidden"
            class="mc-jukebox-arm"
            viewBox="0 0 16 16"
            width="38"
            height="38"
            shape-rendering="crispEdges"
          >
            <rect x="12" y="2" width="2" height="2" fill="#c7cbd1" />
            <rect x="12" y="2" width="1" height="1" fill="#ffffff" />
            <rect x="12" y="4" width="1" height="3" fill="#aeb4bd" />
            <rect x="11" y="7" width="1" height="2" fill="#cfd4dc" />
            <rect x="10" y="9" width="2" height="2" fill="#525866" />
            <rect x="10" y="9" width="1" height="1" fill="#d97757" />
          </svg>
        </span>
      </button>

      <!-- 右侧两行区：上排 曲目信息+切歌按钮，下排 右移对齐的进度条 -->
      <div class="mc-music-body">
        <div class="mc-music-main">
          <div
            class="mc-music-meta"
            :title="
              isEn
                ? `${displayTitle} - ${displayArtist} - ${statusLabel} (${trackCounter})`
                : `${displayTitle} - ${displayArtist} - ${statusLabel}（${trackCounter}）`
            "
          >
            <span class="mc-music-title">{{ displayTitle }}</span>
            <span class="mc-music-sep" aria-hidden="true">-</span>
            <span class="mc-music-artist">{{ displayArtist }}</span>
            <span class="mc-music-sep" aria-hidden="true">-</span>
            <span class="mc-music-state">{{ statusLabel }}</span>
          </div>

          <div class="mc-music-ctrls">
            <button
              type="button"
              class="mc-music-ctrl prev"
              :title="isEn ? 'Previous track' : '上一首'"
              :aria-label="isEn ? 'Previous track' : '上一首'"
              @click="prevTrackAnimated"
            >
              <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                <path fill="currentColor" d="M3 3h2v10H3V3zm9.5 0L6 8l6.5 5V3z" />
              </svg>
            </button>
            <button
              type="button"
              class="mc-music-ctrl play"
              :title="playBtnTitle"
              :aria-label="playBtnTitle"
              :aria-pressed="isPlaying"
              @click="togglePlay"
            >
              <svg v-if="isPlaying" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                <path fill="currentColor" d="M4 3h3v10H4V3zm5 0h3v10H9V3z" />
              </svg>
              <svg v-else viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                <path fill="currentColor" d="M4.5 2.8 13 8l-8.5 5.2V2.8z" />
              </svg>
            </button>
            <button
              type="button"
              class="mc-music-ctrl next"
              :title="isEn ? 'Next track' : '下一首'"
              :aria-label="isEn ? 'Next track' : '下一首'"
              @click="nextTrackAnimated"
            >
              <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
                <path fill="currentColor" d="M11 3h2v10h-2V3zM3.5 3 10 8l-6.5 5V3z" />
              </svg>
            </button>
          </div>
        </div>

        <!-- 播放器底部音乐进度条：右移与曲目信息对齐，拖动/点击跳转并带动唱盘顺/逆时针加速旋转 -->
        <div
          class="mc-music-progress-row"
          :class="{ 'is-disabled': !canSeek, 'is-seeking': localDraggingSeek || isSeeking }"
        >
          <div
            ref="progressTrackRef"
            class="mc-progress-hit"
            role="slider"
            :tabindex="canSeek ? 0 : -1"
            data-mc-sfx="custom"
            :aria-label="isEn ? 'Music playback progress' : '音乐播放进度'"
            :aria-valuemin="0"
            :aria-valuemax="Math.round(duration)"
            :aria-valuenow="Math.round(currentTime)"
            :aria-valuetext="timeDisplay"
            :aria-disabled="!canSeek"
            :title="
              canSeek
                ? isEn
                  ? `Drag or click to seek (${timeDisplay})`
                  : `拖动或点击调节播放进度（${timeDisplay}）`
                : isEn
                  ? 'Insert a disc to scrub progress'
                  : '放入唱片后可调节播放进度'
            "
            @pointerdown="onSeekPointerDown"
            @pointermove="onSeekPointerMove"
            @pointerup="onSeekPointerUp"
            @pointercancel="onSeekPointerUp"
            @keydown.left.prevent="onSeekStep(-5)"
            @keydown.right.prevent="onSeekStep(5)"
          >
            <div class="mc-progress-track">
              <div class="mc-progress-fill" :style="{ width: `${progressPct}%` }"></div>
              <span
                v-if="canSeek"
                class="mc-progress-thumb"
                :style="{ left: `${progressPct}%` }"
                aria-hidden="true"
              ></span>
            </div>
          </div>
          <span class="mc-progress-time" aria-hidden="true">{{ timeDisplay }}</span>
        </div>
      </div>
    </div>

    <!-- 播放器旁的 MC 正面箱子按钮（带原版掀盖开关动画 + 原版开/关箱音效） -->
    <button
      type="button"
      class="mc-chest-btn"
      :class="[variant === 'screen' ? 'is-screen' : 'is-nav', { 'is-open': chestOpen || chestPeekOpen }]"
      data-mc-sfx="custom"
      :aria-expanded="chestOpen"
      :title="
        chestOpen
          ? isEn
            ? 'Close Disc Chest'
            : '关闭唱片箱'
          : isEn
            ? `Open Disc Chest (${MC_TRACKS.length} discs)`
            : `打开唱片箱（共 ${MC_TRACKS.length} 张唱片）`
      "
      :aria-label="isEn ? 'Toggle Minecraft Disc Chest' : '开关 Minecraft 唱片箱'"
      @click="onToggleChest"
    >
      <span class="mc-chest-sprite" :class="{ 'is-open': chestOpen || chestPeekOpen }" aria-hidden="true">
        <img src="/icons/music/chest_front_base.png" alt="" width="22" height="22" class="mc-chest-layer base" />
        <img src="/icons/music/chest_front_lid_open.png" alt="" width="22" height="22" class="mc-chest-layer lid-open" />
        <img src="/icons/music/chest_front_lid.png" alt="" width="22" height="22" class="mc-chest-layer lid-closed" />
      </span>
      <span v-if="variant === 'screen'" class="mc-chest-label">
        {{
          chestOpen
            ? isEn
              ? 'Close Disc Chest'
              : '关闭唱片箱'
            : isEn
              ? `Open Disc Chest (${MC_TRACKS.length} discs)`
              : `打开唱片箱（${MC_TRACKS.length} 张唱片）`
        }}
      </span>
    </button>
  </div>
</template>
