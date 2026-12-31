<script setup>
/*
 * 自定义 Layout，叠加四项交互增强：
 *
 * ① 分页过渡遮罩
 *    VitePress 切换路由时是同步替换内容的，旧页面会立刻消失，
 *    改为在路由变化后铺一层与背景同色的内容区遮罩（z-index 低于导航栏），再淡出。
 *
 * ② 搜索 / 锚点跳转到折叠块内时自动展开祖先 <details>
 *
 * ③ 收起折叠块时，临时抑制标题条上「悬停预览」的三角形旋转
 *    仅在指针仍悬停于标题条时生效，并用 WeakMap 跟踪清理，避免键盘/触屏泄漏。
 *
 * ④ 点击「不可展开的框」时给一次弹跳反馈
 *    prefers-reduced-motion 下直接跳过，且用 WeakMap + 超时兜底防止监听泄漏。
 */
import { useRouter } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'

const { Layout } = DefaultTheme
const { route } = useRouter()

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ── ① 分页过渡遮罩 ─────────────────────────────────── */

const veilActive = ref(false)
let veilRaf = 0
let veilTimer = null

const cancelVeil = () => {
  if (veilRaf) {
    cancelAnimationFrame(veilRaf)
    veilRaf = 0
  }
  if (veilTimer !== null) {
    clearTimeout(veilTimer)
    veilTimer = null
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
    cancelVeil()
    if (!prefersReducedMotion()) {
      veilActive.value = false
      veilRaf = requestAnimationFrame(() => {
        veilRaf = 0
        veilActive.value = true
        veilTimer = setTimeout(() => {
          veilActive.value = false
          veilTimer = null
        }, 460)
      })
    } else {
      veilActive.value = false
    }

    nextTick(() => {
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

/* ── ④ 点击不可展开的框：弹跳反馈 ───────────────────── */

const NUDGE = 'mc-nudge'
const NUDGE_SELECTOR = '.vp-doc .mc-head, .vp-doc .mc-note'
const nudgeCleanups = new WeakMap()

const onDocClick = (event) => {
  if (prefersReducedMotion()) return

  const target = event.target
  if (!(target instanceof Element)) return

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
  safetyTimer = setTimeout(finish, 750)
}

onMounted(() => {
  openDetailsForHash()
  window.addEventListener('hashchange', openDetailsForHash)
  document.addEventListener('toggle', onToggle, true)
  document.addEventListener('click', onDocClick)
})

onUnmounted(() => {
  cancelVeil()
  if (scrollRaf) {
    cancelAnimationFrame(scrollRaf)
    scrollRaf = 0
  }
  window.removeEventListener('hashchange', openDetailsForHash)
  document.removeEventListener('toggle', onToggle, true)
  document.removeEventListener('click', onDocClick)
})
</script>

<template>
  <Layout />
  <div class="mc-page-veil" :class="{ 'is-active': veilActive }" aria-hidden="true" />
</template>
