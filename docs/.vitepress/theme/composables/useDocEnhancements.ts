import { nextTick, provide, ref, type ComputedRef, type Ref } from 'vue'
import { getDocRoot, prefersReducedMotion } from './domHelpers'

export interface LightboxState {
  src: string
  alt: string
  caption: string
}

const SUPPRESS = 'mc-no-hover-turn'
const NUDGE = 'mc-nudge'
const NUDGE_SELECTOR = '.vp-doc .mc-head, .vp-doc .mc-note'

/**
 * 日夜切换 View Transitions、实机截图灯箱、锚点自动展开 <details>、
 * 收起抑制悬停、不可展开框轻横抖反馈及导览卡光斑跟随（无卡片页面零开销短路）
 */
export function useDocEnhancements(options: {
  isDark: Ref<boolean>
  isEn: ComputedRef<boolean>
  requestXpUpdate: () => void
  triggerTotemPop: (slot: HTMLElement, force?: boolean) => void
}) {
  const { isDark, isEn, requestXpUpdate, triggerTotemPop } = options
  const lightbox = ref<LightboxState | null>(null)

  let scrollRaf = 0
  let hasCardsOnPage = false
  const leaveHandlers = new WeakMap<HTMLElement, () => void>()
  const nudgeCleanups = new WeakMap<HTMLElement, () => void>()

  // ── 日夜切换圆形扩散（View Transitions） ──
  const enableTransitions = () =>
    typeof document !== 'undefined' &&
    'startViewTransition' in document &&
    !prefersReducedMotion()

  provide('toggle-appearance', async ({ clientX: x, clientY: y }: MouseEvent) => {
    if (!enableTransitions()) {
      isDark.value = !isDark.value
      return
    }

    const clipPath = [
      `circle(0px at ${x}px ${y}px)`,
      `circle(${Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      )}px at ${x}px ${y}px)`,
    ]

    const docWithVt = document as Document & {
      startViewTransition: (cb: () => Promise<void>) => { ready: Promise<void> }
    }

    await docWithVt.startViewTransition(async () => {
      isDark.value = !isDark.value
      await nextTick()
    }).ready

    document.documentElement.animate(
      { clipPath },
      {
        duration: 380,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
        pseudoElement: '::view-transition-new(root)',
      },
    )
  })

  // ── 实机截图灯箱预览 ──
  const closeLightbox = () => {
    if (!lightbox.value) return
    lightbox.value = null
    if (typeof document !== 'undefined') {
      document.body.style.overflow = ''
    }
  }

  const openLightbox = (img: HTMLImageElement) => {
    const fig = img.closest('figure.feature-shot')
    const caption = fig?.querySelector('figcaption')?.textContent?.trim() || ''
    const fallbackAlt = isEn.value ? 'Feature screenshot' : '功能截图'
    lightbox.value = {
      src: img.currentSrc || img.getAttribute('src') || '',
      alt: img.getAttribute('alt') || caption || fallbackAlt,
      caption,
    }
    document.body.style.overflow = 'hidden'
  }

  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && lightbox.value) {
      closeLightbox()
    }
  }

  // ── 导览卡光斑跟随（在无 .mc-card 的文章页直接布尔短路） ──
  const syncCardPresence = () => {
    if (typeof document === 'undefined') return
    hasCardsOnPage = Boolean(getDocRoot().querySelector('.vp-doc a.mc-card'))
  }

  const onPointerMove = (event: PointerEvent) => {
    if (!hasCardsOnPage || event.pointerType !== 'mouse') return
    const target = event.target
    if (!(target instanceof Element)) return
    const card = target.closest('.vp-doc a.mc-card')
    if (!(card instanceof HTMLElement)) return
    const rect = card.getBoundingClientRect()
    card.style.setProperty('--mx', `${Math.round(event.clientX - rect.left)}px`)
    card.style.setProperty('--my', `${Math.round(event.clientY - rect.top)}px`)
  }

  // ── 锚点 / 搜索跳转到折叠块内时自动展开祖先 <details> ──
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
      if (scrollRaf) window.cancelAnimationFrame(scrollRaf)
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0
        target.scrollIntoView({ block: 'start' })
      })
    }
  }

  // ── 收起后抑制悬停旋转 ──
  const clearSuppress = (summary: HTMLElement) => {
    summary.classList.remove(SUPPRESS)
    const prev = leaveHandlers.get(summary)
    if (prev) {
      summary.removeEventListener('pointerleave', prev)
      leaveHandlers.delete(summary)
    }
  }

  const onToggle = (event: Event) => {
    const el = event.target
    if (!(el instanceof HTMLDetailsElement)) return

    requestXpUpdate()

    const summary = el.querySelector(':scope > summary')
    if (!(summary instanceof HTMLElement)) return

    if (el.open || !summary.matches(':hover')) {
      clearSuppress(summary)
      return
    }

    clearSuppress(summary)
    summary.classList.add(SUPPRESS)
    const onLeave = () => clearSuppress(summary)
    leaveHandlers.set(summary, onLeave)
    summary.addEventListener('pointerleave', onLeave, { once: true })
  }

  // ── 点击不可展开框轻横抖反馈 + KPI 点击图腾翻转 + 截图灯箱委托 ──
  const onDocClick = (event: MouseEvent) => {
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

    const kpiCard = target.closest('.vp-doc .mc-kpi-card')
    if (kpiCard instanceof HTMLElement) {
      const slot = kpiCard.querySelector('.mc-slot')
      if (slot instanceof HTMLElement) triggerTotemPop(slot, true)
      return
    }

    const box = target.closest(NUDGE_SELECTOR)
    if (!(box instanceof HTMLElement)) return

    const prevCleanup = nudgeCleanups.get(box)
    if (prevCleanup) prevCleanup()

    box.classList.remove(NUDGE)
    void box.offsetWidth
    box.classList.add(NUDGE)

    let done = false
    let safetyTimer: number | null = null
    const finish = () => {
      if (done) return
      done = true
      if (safetyTimer !== null) {
        window.clearTimeout(safetyTimer)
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
    safetyTimer = window.setTimeout(finish, 340)
  }

  const cancelPendingScrollRaf = () => {
    if (scrollRaf && typeof window !== 'undefined') {
      window.cancelAnimationFrame(scrollRaf)
      scrollRaf = 0
    }
  }

  return {
    lightbox,
    closeLightbox,
    onKeydown,
    syncCardPresence,
    onPointerMove,
    openDetailsForHash,
    onToggle,
    onDocClick,
    cancelPendingScrollRaf,
  }
}
