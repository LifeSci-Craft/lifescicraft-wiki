<script setup>
/*
 * 自定义 Layout，叠加五项交互增强：
 *
 * ① 切页正文轻淡入
 *    直接给 #VPContent 加快启轻淡入 + 微上浮，避免全屏遮罩引起的「新页闪 1 帧 + 空屏」。
 *
 * ② 搜索 / 锚点跳转到折叠块内时自动展开祖先 <details>
 *
 * ③ 收起折叠块时，临时抑制标题条上「悬停预览」的三角形旋转
 *    仅在指针仍悬停于标题条时生效，并用 WeakMap 跟踪清理，避免键盘/触屏泄漏。
 *
 * ④ 点击「不可展开的框」时给一次轻横向微抖反馈
 *    prefers-reduced-motion 与划选文字复制场景下跳过，且用 WeakMap + 超时兜底防止监听泄漏。
 *
 * ⑤ 实机截图点击放大预览（Lightbox）
 */
import { useRouter } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const { Layout } = DefaultTheme
const { route } = useRouter()

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ── ① 切页正文轻淡入 ───────────────────────────────── */

const PAGE_ENTER = 'mc-page-enter'
let enterTimer = null
let enterCleanup = null

const cancelPageEnter = () => {
  if (enterCleanup) {
    enterCleanup()
    enterCleanup = null
  }
  if (enterTimer !== null) {
    clearTimeout(enterTimer)
    enterTimer = null
  }
}

const playPageEnter = () => {
  if (typeof document === 'undefined' || prefersReducedMotion()) return
  const content = document.getElementById('VPContent')
  if (!(content instanceof HTMLElement)) return

  cancelPageEnter()
  content.classList.remove(PAGE_ENTER)
  void content.offsetWidth
  content.classList.add(PAGE_ENTER)

  const finish = () => {
    content.removeEventListener('animationend', finish)
    content.classList.remove(PAGE_ENTER)
    if (enterTimer !== null) {
      clearTimeout(enterTimer)
      enterTimer = null
    }
    if (enterCleanup === finish) enterCleanup = null
  }
  enterCleanup = finish
  content.addEventListener('animationend', finish, { once: true })
  enterTimer = setTimeout(finish, 240)
}

/* ── ⑤ 实机截图灯箱预览 ─────────────────────────────── */

const lightbox = ref(null)

const closeLightbox = () => {
  if (!lightbox.value) return
  lightbox.value = null
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
}

const openLightbox = (img) => {
  const fig = img.closest('figure.feature-shot')
  const caption = fig?.querySelector('figcaption')?.textContent?.trim() || ''
  lightbox.value = {
    src: img.currentSrc || img.getAttribute('src') || '',
    alt: img.getAttribute('alt') || caption || '功能截图',
    caption,
  }
  document.body.style.overflow = 'hidden'
}

const onKeydown = (event) => {
  if (event.key === 'Escape' && lightbox.value) {
    closeLightbox()
  }
}

/* ── ② 锚点 / 本地搜索跳转到折叠块内时自动展开 ─────── */

let scrollRaf = 0

const openDetailsForHash = () => {
  if (typeof window === 'undefined') return
  const raw = window.location.hash.slice(1)
  if (!raw) return

  let id = raw
  try {
    id = decodeURIComponent(raw)
  } catch {
    id = raw
  }

  const target = document.getElementById(id)
  if (!target) return

  let opened = false
  let ancestor = target.closest('details')
  while (ancestor) {
    if (!ancestor.open) {
      ancestor.open = true
      opened = true
    }
    ancestor = ancestor.parentElement?.closest('details') ?? null
  }

  if (opened) {
    if (scrollRaf) cancelAnimationFrame(scrollRaf)
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0
      target.scrollIntoView({ block: 'start' })
    })
  }
}

watch(
  () => route.path,
  () => {
    closeLightbox()
    nextTick(() => {
      playPageEnter()
      openDetailsForHash()
    })
  },
)

/* ── ③ 收起后抑制悬停旋转（防止键盘 / 触屏泄漏）─────── */

const SUPPRESS = 'mc-no-hover-turn'
const leaveHandlers = new WeakMap()

const clearSuppress = (summary) => {
  summary.classList.remove(SUPPRESS)
  const prev = leaveHandlers.get(summary)
  if (prev) {
    summary.removeEventListener('pointerleave', prev)
    leaveHandlers.delete(summary)
  }
}

const onToggle = (event) => {
  const el = event.target
  if (!(el instanceof HTMLDetailsElement)) return

  const summary = el.querySelector(':scope > summary')
  if (!(summary instanceof HTMLElement)) return

  if (el.open) {
    clearSuppress(summary)
    return
  }

  if (!summary.matches(':hover')) {
    clearSuppress(summary)
    return
  }

  clearSuppress(summary)
  summary.classList.add(SUPPRESS)
  const onLeave = () => {
    clearSuppress(summary)
  }
  leaveHandlers.set(summary, onLeave)
  summary.addEventListener('pointerleave', onLeave, { once: true })
}

/* ── ④ 点击不可展开的框：轻横抖反馈 + 截图灯箱委托 ──── */

const NUDGE = 'mc-nudge'
const NUDGE_SELECTOR = '.vp-doc .mc-head, .vp-doc .mc-note'
const nudgeCleanups = new WeakMap()

const onDocClick = (event) => {
  const target = event.target
  if (!(target instanceof Element)) return

  const shotImg = target.closest('.vp-doc .feature-shot img')
  if (shotImg instanceof HTMLImageElement) {
    openLightbox(shotImg)
    return
  }

  if (prefersReducedMotion()) return

  const selection = window.getSelection()?.toString()
  if (selection && selection.length > 0) return

  if (target.closest('a, button, summary')) return

  const box = target.closest(NUDGE_SELECTOR)
  if (!(box instanceof HTMLElement)) return

  const prevCleanup = nudgeCleanups.get(box)
  if (prevCleanup) prevCleanup()

  box.classList.remove(NUDGE)
  void box.offsetWidth
  box.classList.add(NUDGE)

  let done = false
  let safetyTimer = null
  const finish = () => {
    if (done) return
    done = true
    if (safetyTimer !== null) {
      clearTimeout(safetyTimer)
      safetyTimer = null
    }
    box.removeEventListener('animationend', finish)
    box.classList.remove(NUDGE)
    if (nudgeCleanups.get(box) === finish) {
      nudgeCleanups.delete(box)
    }
  }

  nudgeCleanups.set(box, finish)
  box.addEventListener('animationend', finish, { once: true })
  safetyTimer = setTimeout(finish, 340)
}

onMounted(() => {
  openDetailsForHash()
  window.addEventListener('hashchange', openDetailsForHash)
  window.addEventListener('keydown', onKeydown)
  document.addEventListener('toggle', onToggle, true)
  document.addEventListener('click', onDocClick)
})

onUnmounted(() => {
  cancelPageEnter()
  closeLightbox()
  if (scrollRaf) {
    cancelAnimationFrame(scrollRaf)
    scrollRaf = 0
  }
  window.removeEventListener('hashchange', openDetailsForHash)
  window.removeEventListener('keydown', onKeydown)
  document.removeEventListener('toggle', onToggle, true)
  document.removeEventListener('click', onDocClick)
})
</script>

<template>
  <Layout />
  <Teleport to="body">
    <div
      v-if="lightbox"
      class="mc-lightbox"
      role="dialog"
      aria-modal="true"
      :aria-label="lightbox.alt"
      @click.self="closeLightbox"
    >
      <button
        type="button"
        class="mc-lightbox-close"
        aria-label="关闭大图预览"
        @click="closeLightbox"
      >
        ×
      </button>
      <div class="mc-lightbox-frame">
        <img :src="lightbox.src" :alt="lightbox.alt" class="mc-lightbox-img" />
        <p v-if="lightbox.caption" class="mc-lightbox-caption">{{ lightbox.caption }}</p>
      </div>
    </div>
  </Teleport>
</template>
