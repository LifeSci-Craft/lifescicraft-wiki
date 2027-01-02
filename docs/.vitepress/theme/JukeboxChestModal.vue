<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import {
  activeDrag,
  chestOpen,
  chestSlots,
  ejectDiscToChest,
  flyingDisc,
  hiddenChestSlotIdx,
  moveChestSlot,
  switchTrackAnimated,
  toggleChest,
  TRACK_BY_ID,
  type McTrack,
} from './mcAudioState'
import { playMcChestSound, playMcClickSound } from './mcSound'

const { lang } = useData()
const isEn = computed(() => lang.value.toLowerCase().startsWith('en'))

const overSlotIdx = ref<number | null>(null)
const panelPos = ref<{ top: number; right: number }>({ top: 70, right: 16 })

// 原版 MC 跟随鼠标提示框
const hoveredTrack = ref<McTrack | null>(null)
const tipPos = ref({ x: 0, y: 0 })

const getTrack = (id: string | null): McTrack | null => (id ? TRACK_BY_ID[id] || null : null)

const syncPanelPosition = () => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  const screenBtn = document.querySelector('.mc-chest-btn.is-screen')
  if (screenBtn instanceof HTMLElement) {
    const sr = screenBtn.getBoundingClientRect()
    if (sr.width > 0 && sr.height > 0) {
      const estPanelH = 236
      const maxTop = Math.max(68, window.innerHeight - estPanelH - 12)
      const top = Math.min(maxTop, Math.max(68, Math.round(sr.bottom + 8)))
      panelPos.value = { top, right: 12 }
      return
    }
  }
  const btn = document.querySelector('.mc-chest-btn.is-nav')
  if (btn instanceof HTMLElement) {
    const r = btn.getBoundingClientRect()
    if (r.width > 0 && r.bottom > 0) {
      const top = Math.max(68, Math.round(r.bottom + 14))
      const right = Math.max(12, Math.round(window.innerWidth - r.right - 20))
      panelPos.value = { top, right }
      return
    }
  }
  panelPos.value = { top: 70, right: 16 }
}

const closeChestPanel = () => {
  hoveredTrack.value = null
  toggleChest(false)
  playMcChestSound('close')
}

watch(chestOpen, (open) => {
  if (open) {
    syncPanelPosition()
  } else {
    hoveredTrack.value = null
    overSlotIdx.value = null
  }
})

const updateTipPos = (e: MouseEvent) => {
  const pad = 14
  const estW = 248
  const estH = 98
  let x = e.clientX + 14
  let y = e.clientY - 12
  if (typeof window !== 'undefined') {
    if (x + estW > window.innerWidth - pad) x = Math.max(pad, e.clientX - estW - 12)
    if (y + estH > window.innerHeight - pad) y = Math.max(pad, window.innerHeight - estH - pad)
    if (y < pad) y = pad
  }
  tipPos.value = { x, y }
}

const onHoverEnter = (track: McTrack | null, e: MouseEvent) => {
  if (!track || activeDrag.value) {
    hoveredTrack.value = null
    return
  }
  hoveredTrack.value = track
  updateTipPos(e)
}

const onHoverMove = (e: MouseEvent) => {
  if (!hoveredTrack.value) return
  updateTipPos(e)
}

const onHoverLeave = () => {
  hoveredTrack.value = null
}

// ── 拖拽逻辑：支持箱子 ⇄ 顶栏唱片机双向拖放，以及箱子内部整理 ──
const onDragStartChest = (slotIdx: number, trackId: string, e: DragEvent) => {
  hoveredTrack.value = null
  activeDrag.value = { kind: 'chest', slotIdx, trackId, handled: false }
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', `chest:${slotIdx}:${trackId}`)
  }
}

const onDragEndChest = () => {
  activeDrag.value = null
  overSlotIdx.value = null
}

const onDragOverSlot = (slotIdx: number, e: DragEvent) => {
  if (!activeDrag.value) return
  e.preventDefault()
  if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
  overSlotIdx.value = slotIdx
}

const onDragLeaveSlot = (slotIdx: number) => {
  if (overSlotIdx.value === slotIdx) overSlotIdx.value = null
}

const onDropSlot = (slotIdx: number, e: DragEvent) => {
  e.preventDefault()
  const src = activeDrag.value
  overSlotIdx.value = null
  if (!src) return
  src.handled = true
  activeDrag.value = null

  playMcClickSound()
  if (src.kind === 'jukebox') {
    ejectDiscToChest(slotIdx)
  } else if (src.kind === 'chest') {
    moveChestSlot(src.slotIdx, slotIdx)
  }
}

const onDropChestPanel = (e: DragEvent) => {
  const src = activeDrag.value
  if (!src || src.kind !== 'jukebox') return
  e.preventDefault()
  src.handled = true
  activeDrag.value = null
  overSlotIdx.value = null
  playMcClickSound()
  ejectDiscToChest()
}

// 单击快捷播放：触发平滑飞出/先取回再插入两阶段动画
const onClickChestSlot = (slotIdx: number, trackId: string | null) => {
  if (!trackId) return
  hoveredTrack.value = null
  void switchTrackAnimated(trackId, slotIdx)
}

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && chestOpen.value) {
    closeChestPanel()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', syncPanelPosition, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', syncPanelPosition)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="mc-chest-drop">
      <div
        v-if="chestOpen"
        class="mc-chest-dropdown"
        :class="{ 'is-jukebox-dragging': activeDrag?.kind === 'jukebox' }"
        :style="{ top: `${panelPos.top}px`, right: `${panelPos.right}px` }"
        role="region"
        :aria-label="isEn ? 'Minecraft Disc Chest' : 'Minecraft 唱片箱'"
        @dragover.prevent
        @drop="onDropChestPanel"
      >
        <div class="mc-gui-section-label">
          <span>{{ isEn ? 'Disc Chest' : '唱片箱' }}</span>
          <div class="mc-gui-section-right">
            <span class="mc-gui-section-hint">
              {{ isEn ? 'Drag to jukebox · Drag out to pause' : '拖至上方唱片机播放 · 拖出唱片机暂停' }}
            </span>
            <button
              type="button"
              class="mc-gui-close-btn"
              data-mc-sfx="custom"
              :title="isEn ? 'Close Disc Chest' : '关闭唱片箱'"
              :aria-label="isEn ? 'Close Disc Chest' : '关闭唱片箱'"
              @click="closeChestPanel"
            >
              ×
            </button>
          </div>
        </div>

        <div class="mc-gui-grid">
          <div
            v-for="(slotTrackId, idx) in chestSlots"
            :key="idx"
            :data-slot-idx="idx"
            class="mc-gui-slot"
            :class="{
              'is-occupied': !!slotTrackId && hiddenChestSlotIdx !== idx,
              'is-drop-target': overSlotIdx === idx,
              'is-dragging-src': activeDrag?.kind === 'chest' && activeDrag.slotIdx === idx,
            }"
            :role="slotTrackId ? 'button' : undefined"
            :tabindex="slotTrackId ? 0 : -1"
            :aria-label="
              getTrack(slotTrackId)
                ? `${getTrack(slotTrackId)!.artist} - ${getTrack(slotTrackId)!.title}`
                : isEn
                  ? 'Empty slot'
                  : '空槽位'
            "
            @dragover="onDragOverSlot(idx, $event)"
            @dragleave="onDragLeaveSlot(idx)"
            @drop.stop="onDropSlot(idx, $event)"
            @click="onClickChestSlot(idx, slotTrackId)"
            @mouseenter="onHoverEnter(getTrack(slotTrackId), $event)"
            @mousemove="onHoverMove"
            @mouseleave="onHoverLeave"
          >
            <img
              v-if="getTrack(slotTrackId) && hiddenChestSlotIdx !== idx"
              :src="getTrack(slotTrackId)!.icon"
              :alt="getTrack(slotTrackId)!.title"
              width="28"
              height="28"
              class="mc-gui-disc-img"
              draggable="true"
              @dragstart="onDragStartChest(idx, slotTrackId!, $event)"
              @dragend="onDragEndChest"
            />
          </div>
        </div>
      </div>
    </Transition>

    <!-- 唱片平滑飞出箱子 / 取回箱子过场图层 -->
    <div
      v-if="flyingDisc"
      class="mc-flying-disc"
      :class="`is-${flyingDisc.phase}`"
      :style="{
        left: `${flyingDisc.x}px`,
        top: `${flyingDisc.y}px`,
        opacity: flyingDisc.opacity,
        transform: `translate(-50%, -50%) scale(${flyingDisc.scale.toFixed(3)}) rotate(${flyingDisc.rotate.toFixed(1)}deg)`,
        '--fly-accent': flyingDisc.track.accent,
      }"
      aria-hidden="true"
    >
      <img
        :src="flyingDisc.track.icon"
        alt=""
        width="30"
        height="30"
        class="mc-flying-disc-img"
      />
    </div>

    <!-- Minecraft 原版风格紫黑边框悬浮物品提示框 -->
    <div
      v-if="hoveredTrack"
      class="mc-item-tooltip"
      :style="{ left: `${tipPos.x}px`, top: `${tipPos.y}px` }"
      role="tooltip"
    >
      <div class="mc-tip-name">
        {{
          hoveredTrack.category === 'ost'
            ? isEn
              ? 'Soundtrack Disc'
              : '原声带唱片'
            : isEn
              ? 'Music Disc'
              : '音乐唱片'
        }}
      </div>
      <div class="mc-tip-desc">
        {{ hoveredTrack.artist }} - {{ hoveredTrack.title }}
      </div>
      <div class="mc-tip-action">
        {{ isEn ? 'Drag to jukebox or click to play' : '拖至上方唱片机或点击播放' }}
      </div>
      <div class="mc-tip-id">{{ hoveredTrack.mcId }}</div>
    </div>
  </Teleport>
</template>
