<script setup>
/*
 * 自定义 Layout，在原有 5 项交互增强上叠加 P0–P2 界面增强：
 *
 * ① 切页正文轻淡入
 * ② 搜索 / 锚点跳转到折叠块内时自动展开祖先 <details>
 * ③ 收起折叠块时，临时抑制标题条上「悬停预览」的三角形旋转
 * ④ 点击「不可展开的框」时给一次轻横向微抖反馈
 * ⑤ 实机截图点击放大预览（Lightbox）
 * ⑥ 按当前页封面切换氛围背景与分区「群系色」
 * ⑦ 经验条式阅读进度（rAF 节流）
 * ⑧ 导览卡鼠标光斑跟随（仅精细指针悬停设备）
 * ⑨ 日夜切换圆形扩散（View Transitions）
 * ⑩ 自定义 404 页面（#not-found 插槽）
 */
import { useData, useRouter } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { nextTick, onMounted, onUnmounted, provide, ref, watch } from 'vue'

const { Layout } = DefaultTheme
const { route } = useRouter()
const { isDark } = useData()

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ── ⑨ 日夜切换圆形扩散（View Transitions） ─────────── */

const enableTransitions = () =>
  typeof document !== 'undefined' &&
  'startViewTransition' in document &&
  !prefersReducedMotion()

provide('toggle-appearance', async ({ clientX: x, clientY: y }) => {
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

  await document.startViewTransition(async () => {
    isDark.value = !isDark.value
    await nextTick()
  }).ready

  document.documentElement.animate(
    { clipPath: isDark.value ? clipPath.reverse() : clipPath },
    {
      duration: 380,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
      pseudoElement: `::view-transition-${isDark.value ? 'old' : 'new'}(root)`,
    },
  )
})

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

/* ── ⑥ 氛围背景与分区「群系色」同步 ─────────────────── */

const VIVID_COVERS = new Set([
  '5_faq__MCKeyArt.webp',
  '7_clnews__TrailsAndTales.webp',
])

const resolveSection = (path) => {
  if (!path || path === '/') return 'home'
  if (path.startsWith('/guide/newbie')) return 'newbie'
  if (path.startsWith('/guide/rules')) return 'rules'
  if (path.startsWith('/guide/faq')) return 'faq'
  if (path.startsWith('/features/mods')) return 'mods'
  if (path.startsWith('/features/datapacks')) return 'datapacks'
  if (path.startsWith('/features/mcdr')) return 'mcdr'
  if (path.startsWith('/features')) return 'features'
  if (path.startsWith('/commands')) return 'commands'
  if (path.startsWith('/updates')) return 'updates'
  if (path.startsWith('/links')) return 'links'
  return 'home'
}

const syncAmbient = () => {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.section = resolveSection(route.path)

  const cover = document.querySelector('.mc-hero .hero-cover')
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

/* ── ⑦ 经验条式阅读进度 ─────────────────────────────── */

let xpRaf = 0

const updateXpBar = () => {
  xpRaf = 0
  if (typeof document === 'undefined') return
  const doc = document.documentElement
  const max = doc.scrollHeight - window.innerHeight
  const progress = max > 12 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
  doc.style.setProperty('--mc-xp', progress.toFixed(4))
}

const onScroll = () => {
  if (xpRaf) return
  xpRaf = requestAnimationFrame(updateXpBar)
}

/* ── ⑧ 导览卡光斑跟随 ───────────────────────────────── */

const onPointerMove = (event) => {
  if (event.pointerType !== 'mouse') return
  const target = event.target
  if (!(target instanceof Element)) return
  const card = target.closest('.vp-doc a.mc-card')
  if (!(card instanceof HTMLElement)) return
  const rect = card.getBoundingClientRect()
  card.style.setProperty('--mx', `${Math.round(event.clientX - rect.left)}px`)
  card.style.setProperty('--my', `${Math.round(event.clientY - rect.top)}px`)
}

/* ── ⑩ 自定义 404：触发 VitePress 本地搜索 ─────────── */

const openSearch = () => {
  const btn = document.querySelector('#local-search button, .VPNavBarSearch button')
  if (btn instanceof HTMLElement) btn.click()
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
      syncAmbient()
      updateXpBar()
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

  // 折叠块展开/收起后页面总高变化，同步刷新经验条
  requestAnimationFrame(updateXpBar)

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
  syncAmbient()
  openDetailsForHash()
  updateXpBar()
  window.addEventListener('hashchange', openDetailsForHash)
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  document.addEventListener('toggle', onToggle, true)
  document.addEventListener('click', onDocClick)
  document.addEventListener('pointermove', onPointerMove, { passive: true })
})

onUnmounted(() => {
  cancelPageEnter()
  closeLightbox()
  if (scrollRaf) {
    cancelAnimationFrame(scrollRaf)
    scrollRaf = 0
  }
  if (xpRaf) {
    cancelAnimationFrame(xpRaf)
    xpRaf = 0
  }
  window.removeEventListener('hashchange', openDetailsForHash)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  document.removeEventListener('toggle', onToggle, true)
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('pointermove', onPointerMove)
})
</script>

<template>
  <Layout>
    <template #layout-top>
      <div class="mc-xp-track" aria-hidden="true">
        <div class="mc-xp-fill"></div>
      </div>
    </template>
    <template #not-found>
      <div class="mc-404">
        <div class="mc-404-card">
          <div class="mc-404-slot">
            <img
              src="/icons/item__recovery_compass_00.png"
              class="mc-icon"
              alt="追溯指针"
              width="48"
              height="48"
            />
          </div>
          <div class="mc-404-code">404</div>
          <h1 class="mc-404-title">你好像迷路了</h1>
          <p class="mc-404-desc">
            这个坐标没有加载任何区块。可以回到主页，或直接搜索你要查找的文档。
          </p>
          <div class="mc-404-actions">
            <a href="/" class="mc-404-btn primary">返回 Wiki 主页</a>
            <button type="button" class="mc-404-btn" @click="openSearch">
              搜索文档
            </button>
          </div>
        </div>
      </div>
    </template>
  </Layout>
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
