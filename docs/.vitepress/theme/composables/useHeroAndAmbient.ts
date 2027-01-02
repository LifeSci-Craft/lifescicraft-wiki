import { getDocRoot, prefersReducedMotion } from './domHelpers'

const PAGE_ENTER = 'mc-page-enter'
const VIVID_COVERS = new Set([
  '5_faq__MCKeyArt.webp',
  '7_clnews__TrailsAndTales.webp',
])

function resolveSection(path: string): string {
  const normalized = (path || '/').replace(/^\/en(?=\/|$)/, '') || '/'
  if (normalized === '/') return 'home'
  if (normalized.startsWith('/guide/newbie')) return 'newbie'
  if (normalized.startsWith('/guide/rules')) return 'rules'
  if (normalized.startsWith('/guide/faq')) return 'faq'
  if (normalized.startsWith('/features/mods')) return 'mods'
  if (normalized.startsWith('/features/datapacks')) return 'datapacks'
  if (normalized.startsWith('/features/mcdr')) return 'mcdr'
  if (normalized.startsWith('/features')) return 'features'
  if (normalized.startsWith('/commands')) return 'commands'
  if (normalized.startsWith('/updates')) return 'updates'
  if (normalized.startsWith('/links')) return 'links'
  return 'home'
}

/**
 * 切页轻淡入、分区「群系色」与预模糊氛围背景同步、封面副标题打字机循环动画
 */
export function useHeroAndAmbient() {
  let enterTimer: number | null = null
  let enterCleanup: (() => void) | null = null
  let typerTimer: number | null = null
  let activeTyperEl: HTMLElement | null = null

  const cancelPageEnter = () => {
    if (enterCleanup) {
      enterCleanup()
      enterCleanup = null
    }
    if (enterTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(enterTimer)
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
        window.clearTimeout(enterTimer)
        enterTimer = null
      }
      if (enterCleanup === finish) enterCleanup = null
    }
    enterCleanup = finish
    content.addEventListener('animationend', finish, { once: true })
    enterTimer = window.setTimeout(finish, 240)
  }

  const syncAmbient = (routePath: string) => {
    if (typeof document === 'undefined') return
    const root = document.documentElement
    root.dataset.section = resolveSection(routePath)

    const cover = getDocRoot().querySelector('.mc-hero .hero-cover')
    const src = cover?.getAttribute('src') || ''
    const m = src.match(/\/covers\/([^/]+\.webp)$/)
    if (m) {
      const file = m[1]
      root.style.setProperty('--mc-ambient', `url('/covers/ambient/${file}')`)
      if (VIVID_COVERS.has(file)) {
        root.dataset.ambientTone = 'vivid'
      } else {
        delete root.dataset.ambientTone
      }
    } else {
      root.style.setProperty('--mc-ambient', "url('/covers/ambient/0_home__26.3WildernessBound.webp')")
      delete root.dataset.ambientTone
    }
  }

  const stopTypewriter = (restore = false) => {
    if (typerTimer !== null && typeof window !== 'undefined') {
      window.clearTimeout(typerTimer)
      typerTimer = null
    }
    if (activeTyperEl) {
      if (restore && activeTyperEl.dataset.fullText) {
        activeTyperEl.textContent = activeTyperEl.dataset.fullText
      }
      activeTyperEl.classList.remove('mc-typing')
      activeTyperEl = null
    }
  }

  const startTypewriter = () => {
    stopTypewriter(true)
    if (typeof document === 'undefined') return
    const el = getDocRoot().querySelector('.vp-doc .mc-hero-sub')
    if (!(el instanceof HTMLElement)) return

    const fullText = (el.dataset.fullText || el.textContent || '').trim()
    if (!fullText) return
    el.dataset.fullText = fullText
    el.setAttribute('aria-label', fullText)

    if (prefersReducedMotion()) {
      el.textContent = fullText
      return
    }

    activeTyperEl = el
    el.classList.add('mc-typing')
    const chars = Array.from(fullText)
    let index = 0
    let deleting = false

    const step = () => {
      if (activeTyperEl !== el) return
      if (!deleting) {
        index += 1
        el.textContent = chars.slice(0, index).join('')
        if (index >= chars.length) {
          deleting = true
          typerTimer = window.setTimeout(step, 5000)
          return
        }
        const ch = chars[index - 1]
        const delay = ch.charCodeAt(0) > 127 ? 78 : 44
        typerTimer = window.setTimeout(step, delay)
      } else {
        index -= 1
        el.textContent = chars.slice(0, index).join('')
        if (index <= 0) {
          deleting = false
          typerTimer = window.setTimeout(step, 460)
          return
        }
        typerTimer = window.setTimeout(step, 26)
      }
    }

    el.textContent = ''
    typerTimer = window.setTimeout(step, 260)
  }

  return {
    playPageEnter,
    cancelPageEnter,
    syncAmbient,
    startTypewriter,
    stopTypewriter,
  }
}
