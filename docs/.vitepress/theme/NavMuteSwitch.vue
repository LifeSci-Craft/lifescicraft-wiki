<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  initMcAudio,
  isMuted,
  REPEATER_VOLUMES,
  setVolume,
  toggleMute,
  volume,
} from './mcAudioState'
import { playMcClickSound } from './mcSound'

defineProps<{
  variant?: 'nav' | 'screen'
}>()

const { lang } = useData()
const isEn = computed(() => lang.value.toLowerCase().startsWith('en'))

const panelOpen = ref(false)
const wrapRef = ref<HTMLElement | null>(null)
const boardRef = ref<HTMLElement | null>(null)
const draggingTorch = ref(false)

// 红石中继器 5 档：0 -> 100%, 1 -> 75%, 2 -> 50% (默认), 3 -> 25%, 4 -> 0%（仅音乐静音，保留点击音效）
const REPEATER_STEP_Y_PCT = [40.625, 51.5625, 62.5, 73.4375, 84.375] as const

const repeaterStepIndex = computed(() => {
  const idx = REPEATER_VOLUMES.indexOf(volume.value as (typeof REPEATER_VOLUMES)[number])
  return idx === -1 ? 2 : idx
})

const isMusicOnlyMuted = computed(() => !isMuted.value && volume.value === 0)

const btnTitle = computed(() => {
  if (isMuted.value) {
    return isEn.value
      ? 'Global mute ON (Click Note Block for Redstone volume control)'
      : '全局已静音（点击音符盒打开红石音量调节）'
  }
  if (volume.value === 0) {
    return isEn.value
      ? 'Music 0% · Click SFX ON (Click Note Block to adjust)'
      : '音乐音量 0% · 点击音效正常（点击音符盒调节红石音量）'
  }
  return isEn.value
    ? `Music volume ${volume.value}% (Click Note Block for Redstone audio control)`
    : `音乐音量 ${volume.value}%（点击音符盒打开红石音量与静音控制）`
})

const headerValueText = computed(() => {
  if (isMuted.value) return isEn.value ? 'Muted' : '全局静音'
  if (volume.value === 0) return isEn.value ? 'BGM 0%' : '音乐 0%'
  return `${volume.value}%`
})

const sliderTorchTopPct = computed(() => REPEATER_STEP_Y_PCT[repeaterStepIndex.value])

const selectRepeaterStep = (stepIdx: number) => {
  const clamped = Math.max(0, Math.min(REPEATER_VOLUMES.length - 1, stepIdx))
  const nextVol = REPEATER_VOLUMES[clamped]
  const changed = nextVol !== volume.value || isMuted.value
  setVolume(nextVol)
  if (changed) playMcClickSound()
}

const applyPointerToRepeater = (clientY: number, el: HTMLElement | null) => {
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.height <= 0) return
  const ratio = (clientY - rect.top) / rect.height
  let bestIdx = 0
  let bestDist = Infinity
  REPEATER_STEP_Y_PCT.forEach((pct, idx) => {
    const dist = Math.abs(ratio - pct / 100)
    if (dist < bestDist) {
      bestDist = dist
      bestIdx = idx
    }
  })
  selectRepeaterStep(bestIdx)
}

const onRepeaterPointerDown = (e: PointerEvent) => {
  const el = (e.currentTarget as HTMLElement) || boardRef.value
  if (!el) return
  e.preventDefault()
  draggingTorch.value = true
  try {
    el.setPointerCapture(e.pointerId)
  } catch {
    // 忽略不支持 pointer capture 的环境
  }
  applyPointerToRepeater(e.clientY, el)
}

const onRepeaterPointerMove = (e: PointerEvent) => {
  if (!draggingTorch.value) return
  const el = (e.currentTarget as HTMLElement) || boardRef.value
  applyPointerToRepeater(e.clientY, el)
}

const onRepeaterPointerUp = (e: PointerEvent) => {
  if (!draggingTorch.value) return
  draggingTorch.value = false
  const el = (e.currentTarget as HTMLElement) || boardRef.value
  try {
    el?.releasePointerCapture(e.pointerId)
  } catch {
    // 忽略
  }
}

const onRepeaterWheel = (e: WheelEvent) => {
  e.preventDefault()
  const delta = e.deltaY < 0 ? -1 : 1
  selectRepeaterStep(repeaterStepIndex.value + delta)
}

// 上方固定红石火把：切换全局静音（控制全站点击音效 + 箱子音效 + 唱片机音乐）
const onToggleGlobalMute = () => {
  const wasMuted = isMuted.value
  toggleMute()
  if (wasMuted && !isMuted.value) {
    playMcClickSound()
  }
}

const onDocPointerDown = (e: PointerEvent) => {
  if (!panelOpen.value) return
  const target = e.target
  if (target instanceof Node && wrapRef.value?.contains(target)) return
  panelOpen.value = false
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && panelOpen.value) {
    panelOpen.value = false
  }
}

onMounted(() => {
  initMcAudio()
  document.addEventListener('pointerdown', onDocPointerDown, true)
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  document.removeEventListener('pointerdown', onDocPointerDown, true)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <!-- 桌面顶栏与手机顶栏：MC 原版音符盒按钮 → 点击展开红石中继器面板 -->
  <div
    v-if="variant !== 'screen'"
    ref="wrapRef"
    class="mc-audio-btn-wrap is-nav"
  >
    <button
      type="button"
      class="mc-mute-btn is-nav"
      :class="{
        'is-muted': isMuted,
        'is-music-zero': isMusicOnlyMuted,
        'is-open': panelOpen,
      }"
      :aria-expanded="panelOpen"
      :title="btnTitle"
      :aria-label="isEn ? 'Open Redstone audio controls' : '打开红石声音控制'"
      @click="panelOpen = !panelOpen"
    >
      <span class="mc-noteblock-wrap" aria-hidden="true">
        <img
          src="/icons/music/note_block.png"
          alt=""
          width="18"
          height="18"
          class="mc-noteblock-img"
        />
        <span v-if="isMuted" class="mc-noteblock-slash"></span>
        <span v-else-if="isMusicOnlyMuted" class="mc-noteblock-zero-dot"></span>
      </span>
    </button>

    <Transition name="mc-chest-drop">
      <div
        v-if="panelOpen"
        class="mc-repeater-popover"
        role="group"
        :aria-label="isEn ? 'Redstone repeater volume and global mute' : '红石中继器音量与全局静音调节'"
        @wheel="onRepeaterWheel"
      >
        <div class="mc-repeater-head">
          <span class="mc-repeater-title">{{ isEn ? 'Redstone Vol.' : '红石音量' }}</span>
          <span
            class="mc-repeater-val"
            :class="{ 'is-muted': isMuted, 'is-music-zero': isMusicOnlyMuted }"
          >
            {{ headerValueText }}
          </span>
        </div>

        <div class="mc-repeater-body">
          <!-- 96×96 原版红石中继器顶面 -->
          <div
            ref="boardRef"
            class="mc-repeater-board"
            :class="{ 'is-lit': !isMuted, 'is-dragging': draggingTorch }"
          >
            <!-- 上方固定红石火把：切换全局静音（含音乐与全部网页音效） -->
            <button
              type="button"
              class="mc-repeater-torch is-fixed"
              :class="{ 'is-lit': !isMuted }"
              data-mc-sfx="custom"
              :title="
                isMuted
                  ? isEn
                    ? 'Click to light Redstone Torch (unmute all)'
                    : '点击点亮红石火把取消全局静音'
                  : isEn
                    ? 'Click to turn off Redstone Torch (mute all)'
                    : '点击熄灭红石火把开启全局静音'
              "
              :aria-label="
                isMuted
                  ? isEn
                    ? 'Disable global mute'
                    : '取消全局静音'
                  : isEn
                    ? 'Enable global mute'
                    : '开启全局静音'
              "
              :aria-pressed="isMuted"
              @click.stop="onToggleGlobalMute"
            >
              <span class="mc-torch-head" aria-hidden="true"></span>
            </button>

            <!-- 下方红石导槽交互区：上下拖动调节音乐播放器 5 档音量（最底 0% 仅静音乐，保留点击音效） -->
            <div
              class="mc-repeater-groove-hit"
              role="slider"
              tabindex="0"
              :aria-label="isEn ? 'Music player volume step' : '音乐播放器音量档位'"
              aria-orientation="vertical"
              :aria-valuemin="0"
              :aria-valuemax="100"
              :aria-valuenow="isMuted ? 0 : volume"
              :title="
                isEn
                  ? 'Drag Redstone Torch up/down to set music volume (100% / 75% / 50% / 25% / 0% music-only mute)'
                  : '上下拖动红石火把调节音乐音量（100% / 75% / 50% / 25% / 0% 仅静音乐）'
              "
              @pointerdown="onRepeaterPointerDown"
              @pointermove="onRepeaterPointerMove"
              @pointerup="onRepeaterPointerUp"
              @pointercancel="onRepeaterPointerUp"
              @keydown.up.prevent="selectRepeaterStep(repeaterStepIndex - 1)"
              @keydown.down.prevent="selectRepeaterStep(repeaterStepIndex + 1)"
            >
              <span
                class="mc-repeater-torch is-movable"
                :class="{
                  'is-lit': !isMuted && volume > 0,
                  'is-music-zero': isMusicOnlyMuted,
                  'is-dragging': draggingTorch,
                }"
                :style="{ top: `${sliderTorchTopPct}%` }"
              >
                <span class="mc-torch-head" aria-hidden="true"></span>
              </span>
            </div>
          </div>

          <!-- 右侧 5 档刻度标签（含最底 0% 仅音乐静音） -->
          <div class="mc-repeater-ticks">
            <button
              v-for="(v, idx) in REPEATER_VOLUMES"
              :key="v"
              type="button"
              class="mc-repeater-tick"
              :class="{
                'is-active': !isMuted && repeaterStepIndex === idx,
                'is-zero': v === 0,
              }"
              :title="
                v === 0
                  ? isEn
                    ? 'Mute music player only (0%), keep button & chest SFX'
                    : '仅将音乐播放器调至 0%，保留按钮与箱子点击音效'
                  : isEn
                    ? `Music volume ${v}%`
                    : `音乐音量 ${v}%`
              "
              data-mc-sfx="custom"
              @click="selectRepeaterStep(idx)"
            >
              {{ v }}%
            </button>
          </div>
        </div>

        <div class="mc-repeater-hint">
          {{ isEn ? 'Top: mute all · 0%: keep SFX' : '上火把全静音 · 下火把0%留音效' }}
        </div>
      </div>
    </Transition>
  </div>

  <!-- 移动端抽屉内：合并为一行红石火把全局静音 + 5 档音乐音量（0% 保留点击音效） -->
  <div v-else class="mc-screen-vol-row">
    <button
      type="button"
      class="mc-screen-torch-btn"
      :class="{ 'is-lit': !isMuted }"
      data-mc-sfx="custom"
      :title="
        isMuted
          ? isEn
            ? 'Disable global mute'
            : '取消全局静音'
          : isEn
            ? 'Enable global mute'
            : '开启全局静音'
      "
      :aria-label="
        isMuted
          ? isEn
            ? 'Disable global mute'
            : '取消全局静音'
          : isEn
            ? 'Enable global mute'
            : '开启全局静音'
      "
      @click="onToggleGlobalMute"
    >
      <span class="mc-torch-head" aria-hidden="true"></span>
    </button>
    <div class="mc-screen-ticks">
      <button
        v-for="(v, idx) in [...REPEATER_VOLUMES].reverse()"
        :key="v"
        type="button"
        class="mc-repeater-tick"
        :class="{
          'is-active': !isMuted && volume === v,
          'is-zero': v === 0,
        }"
        :title="
          v === 0
            ? isEn
              ? 'Music-only mute (keep click SFX)'
              : '仅音乐静音（保留点击音效）'
            : isEn
              ? `Music volume ${v}%`
              : `音乐音量 ${v}%`
        "
        data-mc-sfx="custom"
        @click="selectRepeaterStep(REPEATER_VOLUMES.length - 1 - idx)"
      >
        {{ v }}%
      </button>
    </div>
  </div>
</template>
