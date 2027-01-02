<script setup>
/*
 * 自定义 Layout，集成交互与视觉增强：
 *
 * ① 切页正文轻淡入
 * ② 搜索 / 锚点跳转到折叠块内时自动展开祖先 <details>
 * ③ 收起折叠块时，临时抑制标题条上「悬停预览」的三角形旋转
 * ④ 点击「不可展开的框」时给一次轻横向微抖反馈
 * ⑤ 实机截图点击放大预览（Lightbox）
 * ⑥ 按当前页封面切换氛围背景与分区「群系色」
 * ⑦ 经验条式阅读进度 + 滑到底部散出原版 MC 经验球贴图粒子
 * ⑧ 导览卡鼠标光斑跟随（仅精细指针悬停设备）
 * ⑨ 日夜切换圆形扩散（View Transitions）
 * ⑩ 自定义 404 页面（#not-found 插槽）
 * ⑪ 物品栏图标原版不死图腾触发效果（360° 翻转 + 冲破格子放大 + 原版 glitter 粒子爆散）
 * ⑫ 封面副标题打字机循环动画（完成后停顿 5 秒）
 * ⑬ 首页服务器状态灯实时检测（serverStatus.ts 配置）
 */
import { useData, useRouter } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import { computed, nextTick, onMounted, onUnmounted, provide, ref, watch } from 'vue'
import { fetchServerStatus, SERVER_STATUS_CONFIG } from './serverStatus'
import { installMcClickSound } from './mcSound'
import RankAsideCard from './RankAsideCard.vue'
import NavMusicPlayer from './NavMusicPlayer.vue'
import NavMuteSwitch from './NavMuteSwitch.vue'
import NavLangSwitch from './NavLangSwitch.vue'
import JukeboxChestModal from './JukeboxChestModal.vue'

const { Layout } = DefaultTheme
const { route } = useRouter()
const { isDark, frontmatter, lang } = useData()
const isEn = computed(() => lang.value.toLowerCase().startsWith('en'))

/* 始终指向唯一真实正文容器，避免命中活塞转场浮层里的旧页面克隆 */
const getDocRoot = () =>
  (typeof document !== 'undefined' ? document.getElementById('VPContent') : null) || document

/* ── ⑭ 窄屏（<1280px）首页底部内联展示在线动态卡片，避免与右侧栏双挂载重复请求 ── */
const isNarrow = ref(false)
let narrowMql = null
const syncNarrow = () => {
  if (!narrowMql) return
  isNarrow.value = narrowMql.matches
}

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

  // 浅→深与深→浅统一让 new(root) 从点击处向外扩散，避免冻结的 old(root) 盖住红石灯开关 380ms 导致滑块瞬间跳变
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
  const normalized = (path || '/').replace(/^\/en(?=\/|$)/, '') || '/'
  if (!normalized || normalized === '/') return 'home'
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

const syncAmbient = () => {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.section = resolveSection(route.path)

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

/* ── 全局特效画布（原版经验球 experience_orb.png + 原版 glitter_sheet.png） ── */

const fxCanvas = ref(null)
let fxRaf = 0
let xpParticles = []
let totemParticles = []
let xpOrbImg = null
let glitterImg = null
let tintCanvas = null
let tintCtx = null

const ensureSpriteAssets = () => {
  if (typeof Image === 'undefined') return
  if (!xpOrbImg) {
    const img = new Image()
    img.src = '/icons/particles/experience_orb.png'
    xpOrbImg = img
  }
  if (!glitterImg) {
    const img = new Image()
    img.src = '/icons/particles/glitter_sheet.png'
    glitterImg = img
  }
  if (!tintCanvas) {
    tintCanvas = document.createElement('canvas')
    tintCanvas.width = 16
    tintCanvas.height = 16
    tintCtx = tintCanvas.getContext('2d')
    if (tintCtx) tintCtx.imageSmoothingEnabled = false
  }
}

const resizeFxCanvas = () => {
  const canvas = fxCanvas.value
  if (!canvas || typeof window === 'undefined') return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const w = window.innerWidth
  const h = window.innerHeight
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  canvas.style.width = `${w}px`
  canvas.style.height = `${h}px`
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.imageSmoothingEnabled = false
  }
}

const clearAllFx = () => {
  if (fxRaf) {
    cancelAnimationFrame(fxRaf)
    fxRaf = 0
  }
  xpParticles = []
  totemParticles = []
  const canvas = fxCanvas.value
  if (canvas) {
    const ctx = canvas.getContext('2d')
    ctx?.clearRect(0, 0, window.innerWidth, window.innerHeight)
  }
}

// 使用原版 MC ExperienceOrbRenderer 配色曲线（绿 ↔ 黄绿循环）着色 16×16 贴图帧
const drawTintedSprite = (dstCtx, img, sx, sy, sw, sh, dx, dy, size, r, g, b, alpha) => {
  if (!tintCanvas || !tintCtx) return
  if (tintCanvas.width !== sw || tintCanvas.height !== sh) {
    tintCanvas.width = sw
    tintCanvas.height = sh
    tintCtx.imageSmoothingEnabled = false
  }
  tintCtx.globalCompositeOperation = 'source-over'
  tintCtx.clearRect(0, 0, sw, sh)
  tintCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)
  tintCtx.globalCompositeOperation = 'multiply'
  tintCtx.fillStyle = `rgb(${r},${g},${b})`
  tintCtx.fillRect(0, 0, sw, sh)
  tintCtx.globalCompositeOperation = 'destination-in'
  tintCtx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh)
  tintCtx.globalCompositeOperation = 'source-over'

  dstCtx.save()
  dstCtx.globalAlpha = alpha
  dstCtx.imageSmoothingEnabled = false
  dstCtx.drawImage(tintCanvas, 0, 0, sw, sh, Math.round(dx - size / 2), Math.round(dy - size / 2), size, size)
  dstCtx.restore()
}

const ensureFxLoop = () => {
  if (fxRaf) return
  const tick = () => {
    const cv = fxCanvas.value
    if (!cv) {
      fxRaf = 0
      return
    }
    const ctx = cv.getContext('2d')
    if (!ctx) {
      fxRaf = 0
      return
    }
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    ctx.imageSmoothingEnabled = false

    // 1. 经验条拉满：原版 experience_orb.png（4×4 图集，取前 6 种常见尺寸帧）
    if (xpOrbImg && xpOrbImg.complete && xpOrbImg.naturalWidth > 0) {
      const nextXp = []
      for (const p of xpParticles) {
        p.life += 1
        if (p.life >= p.maxLife) continue
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.988
        p.vy = p.vy * 0.992 + 0.062
        const t = p.life / p.maxLife
        const alpha = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28)
        // 原版经验球颜色公式：在鲜绿与黄绿间呼吸
        const phase = p.phase + p.life * 0.095
        const r = Math.round(((Math.sin(phase) + 1) * 0.5) * 235)
        const g = 255
        const b = Math.round(((Math.sin(phase + 4.18879) + 1) * 0.1) * 255)
        const col = p.tile % 4
        const row = Math.floor(p.tile / 4)
        drawTintedSprite(ctx, xpOrbImg, col * 16, row * 16, 16, 16, p.x, p.y, p.size, r, g, b, alpha)
        nextXp.push(p)
      }
      xpParticles = nextXp
    } else {
      xpParticles = []
    }

    // 2. 物品栏不死图腾触发：原版 glitter_sheet.png（8 帧，由大到小消散，绿 75% / 金 25%）
    if (glitterImg && glitterImg.complete && glitterImg.naturalWidth > 0) {
      const nextTotem = []
      for (const p of totemParticles) {
        p.life += 1
        if (p.life >= p.maxLife) continue
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.96
        p.vy = p.vy * 0.96 + 0.042
        const t = p.life / p.maxLife
        // SimpleAnimatedParticle：从高帧号向低帧号收缩（7 → 0）
        const frame = Math.max(0, Math.min(7, Math.floor((1 - t) * 8)))
        const alpha = t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.35)
        drawTintedSprite(
          ctx,
          glitterImg,
          frame * 8,
          0,
          8,
          8,
          p.x,
          p.y,
          p.size,
          p.r,
          p.g,
          p.b,
          alpha,
        )
        nextTotem.push(p)
      }
      totemParticles = nextTotem
    } else {
      totemParticles = []
    }

    if (xpParticles.length > 0 || totemParticles.length > 0) {
      fxRaf = requestAnimationFrame(tick)
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      fxRaf = 0
    }
  }
  fxRaf = requestAnimationFrame(tick)
}

/* ── ⑪ 物品栏图标包裹 + 原版不死图腾触发（360° 翻转 + 爆粒子） ─ */

const SLOT_ICON_SELECTOR = [
  '.vp-doc a.mc-card > img.mc-icon',
  '.vp-doc details.mc-section > summary > .mc-t > img.mc-icon',
  '.vp-doc .mc-head > img.mc-icon',
  '.vp-doc .mc-kpi-head > img.mc-kpi-icon',
].join(', ')

const TRIGGER_SELECTOR = '.vp-doc a.mc-card, .vp-doc details.mc-section > summary, .vp-doc .mc-head, .vp-doc .mc-kpi-card, .mc-slot'

const totemCooldowns = new WeakMap()
const totemAnims = new WeakMap()

const wrapInventoryIcons = () => {
  if (typeof document === 'undefined') return
  getDocRoot().querySelectorAll(SLOT_ICON_SELECTOR).forEach((img) => {
    if (!(img instanceof HTMLImageElement)) return
    if (img.parentElement?.classList.contains('mc-slot')) return
    const slot = document.createElement('span')
    slot.className = 'mc-slot'
    img.parentNode?.insertBefore(slot, img)
    slot.appendChild(img)
  })
}

const spawnTotemParticles = (cx, cy) => {
  if (prefersReducedMotion()) return
  ensureSpriteAssets()
  resizeFxCanvas()

  // 参考原版 TotemParticle：绿系 75% / 金黄系 25%，速度放缓以配合 2s 原版时长
  for (let i = 0; i < 20; i += 1) {
    const angle = Math.random() * Math.PI * 2
    const speed = 1.0 + Math.random() * 2.2
    const isGold = Math.random() < 0.25
    const r = isGold ? 200 + Math.floor(Math.random() * 55) : 45 + Math.floor(Math.random() * 75)
    const g = isGold ? 195 + Math.floor(Math.random() * 50) : 175 + Math.floor(Math.random() * 80)
    const b = isGold ? 35 + Math.floor(Math.random() * 45) : 10 + Math.floor(Math.random() * 40)
    totemParticles.push({
      x: cx + (Math.random() - 0.5) * 14,
      y: cy + (Math.random() - 0.5) * 14,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.85,
      size: 10 + Math.round(Math.random() * 6),
      life: 0,
      maxLife: 56 + Math.floor(Math.random() * 44),
      r,
      g,
      b,
    })
  }
  ensureFxLoop()
}

const triggerTotemPop = (slot, force = false) => {
  if (prefersReducedMotion()) return
  const img = slot.querySelector('img')
  if (!(img instanceof HTMLImageElement)) return

  const now = performance.now()
  const last = totemCooldowns.get(slot) || 0
  if (!force && now - last < 900) return
  totemCooldowns.set(slot, now)

  // 格子外缘短暂金绿闪烁
  slot.classList.remove('is-totem-pop')
  void slot.offsetWidth
  slot.classList.add('is-totem-pop')
  setTimeout(() => slot.classList.remove('is-totem-pop'), 1850)

  // 取消旧动画并重播：严格对齐原版 MC 40 ticks (2000ms) 的弹出 + 360° 翻转节奏
  const prevAnim = totemAnims.get(img)
  if (prevAnim) prevAnim.cancel()

  const anim = img.animate(
    [
      { transform: 'translateY(0px) scale(1) rotateY(0deg) rotateZ(0deg)', filter: 'none', offset: 0 },
      {
        transform: 'translateY(-6px) scale(1.62) rotateY(90deg) rotateZ(-14deg)',
        filter: 'drop-shadow(0 0 8px rgba(255,232,96,0.9)) drop-shadow(0 0 12px rgba(96,232,88,0.65))',
        offset: 0.18,
      },
      {
        transform: 'translateY(-11px) scale(1.85) rotateY(180deg) rotateZ(12deg)',
        filter: 'drop-shadow(0 0 10px rgba(255,244,130,0.95)) drop-shadow(0 0 16px rgba(96,232,88,0.72))',
        offset: 0.38,
      },
      {
        transform: 'translateY(-8px) scale(1.7) rotateY(270deg) rotateZ(-10deg)',
        filter: 'drop-shadow(0 0 8px rgba(255,232,96,0.85)) drop-shadow(0 0 12px rgba(96,232,88,0.6))',
        offset: 0.58,
      },
      {
        transform: 'translateY(-3px) scale(1.42) rotateY(360deg) rotateZ(5deg)',
        filter: 'drop-shadow(0 0 5px rgba(255,232,96,0.5))',
        offset: 0.78,
      },
      {
        transform: 'translateY(0px) scale(1.12) rotateY(360deg) rotateZ(-2deg)',
        filter: 'none',
        offset: 0.91,
      },
      { transform: 'translateY(0px) scale(1) rotateY(360deg) rotateZ(0deg)', filter: 'none', offset: 1 },
    ],
    {
      duration: 2000,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'none',
    },
  )
  totemAnims.set(img, anim)

  const rect = slot.getBoundingClientRect()
  spawnTotemParticles(rect.left + rect.width / 2, rect.top + rect.height / 2)
}

const onPointerOver = (event) => {
  if (event.pointerType !== 'mouse') return
  const target = event.target
  if (!(target instanceof Element)) return
  const trigger = target.closest(TRIGGER_SELECTOR)
  if (!trigger) return
  const related = event.relatedTarget
  if (related instanceof Node && trigger.contains(related)) return
  const slot = trigger.classList.contains('mc-slot') ? trigger : trigger.querySelector('.mc-slot')
  if (slot instanceof HTMLElement) triggerTotemPop(slot)
}

/* ── ⑫ 封面副标题打字机循环动画（完成后停顿 5 秒） ───── */

let typerTimer = null
let activeTyperEl = null

const stopTypewriter = (restore = false) => {
  if (typerTimer !== null) {
    clearTimeout(typerTimer)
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
        typerTimer = setTimeout(step, 5000) // 输入完成后停顿 5 秒
        return
      }
      const ch = chars[index - 1]
      const delay = ch.charCodeAt(0) > 127 ? 78 : 44
      typerTimer = setTimeout(step, delay)
    } else {
      index -= 1
      el.textContent = chars.slice(0, index).join('')
      if (index <= 0) {
        deleting = false
        typerTimer = setTimeout(step, 460)
        return
      }
      typerTimer = setTimeout(step, 26)
    }
  }

  el.textContent = ''
  typerTimer = setTimeout(step, 260)
}

/* ── ⑬ 首页服务器状态灯实时检测 ─────────────────────── */

let statusTimer = null

const applyServerStatus = (result) => {
  if (typeof document === 'undefined') return
  const pill = getDocRoot().querySelector('.vp-doc .mc-hero-pill')
  if (!(pill instanceof HTMLElement)) return
  pill.dataset.status = result.state
  pill.setAttribute('title', result.tooltip)
  pill.setAttribute(
    'aria-label',
    isEn.value
      ? `Server status: ${result.label}. ${result.tooltip}`
      : `服务器状态：${result.label}。${result.tooltip}`,
  )
}

const refreshServerStatus = async () => {
  const pill = getDocRoot().querySelector('.vp-doc .mc-hero-pill')
  if (!(pill instanceof HTMLElement)) return
  if (SERVER_STATUS_CONFIG.endpoint) {
    pill.dataset.status = 'checking'
  }
  const result = await fetchServerStatus(isEn.value)
  applyServerStatus(result)
}

const setupStatusPolling = () => {
  if (statusTimer !== null) {
    clearInterval(statusTimer)
    statusTimer = null
  }
  if (!getDocRoot().querySelector('.vp-doc .mc-hero-pill')) return
  refreshServerStatus()
  if (SERVER_STATUS_CONFIG.endpoint) {
    statusTimer = setInterval(refreshServerStatus, SERVER_STATUS_CONFIG.refreshMs)
  }
}

/* ── ⑦ 经验条式阅读进度 + 拉满散出原版经验球贴图 ─────── */

const xpFull = ref(false)
let xpRaf = 0
let xpBurstArmed = true

const spawnXpBurst = () => {
  if (prefersReducedMotion()) return
  ensureSpriteAssets()
  resizeFxCanvas()

  const width = window.innerWidth
  const navBar = document.querySelector('.VPNavBar')
  const barY = navBar ? navBar.getBoundingClientRect().bottom : 64
  const centers = [0.16, 0.35, 0.54, 0.72, 0.88].map((ratio) => width * ratio)

  for (let i = 0; i < 36; i += 1) {
    const clustered = i < 25
    const originX = clustered
      ? centers[i % centers.length] + (Math.random() - 0.5) * 44
      : Math.random() * width
    // 约 60% 的经验球先向上抛起再受重力回落，其余向斜下方缓落，速度整体放慢
    const tossUp = Math.random() < 0.6
    const vx = (Math.random() - 0.5) * (clustered ? 3.2 : 1.9)
    const vy = tossUp
      ? -(1.7 + Math.random() * 2.1)
      : 0.6 + Math.random() * 1.5
    xpParticles.push({
      x: originX,
      y: barY - 2,
      vx,
      vy,
      size: 14 + Math.round(Math.random() * 10),
      tile: Math.floor(Math.random() * 6), // 原版前 6 个尺寸帧
      life: 0,
      maxLife: 92 + Math.floor(Math.random() * 52),
      phase: Math.random() * Math.PI * 2,
    })
  }
  ensureFxLoop()
}

const updateXpBar = () => {
  xpRaf = 0
  if (typeof document === 'undefined') return
  const doc = document.documentElement
  const max = doc.scrollHeight - window.innerHeight
  const progress = max > 12 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
  doc.style.setProperty('--mc-xp', progress.toFixed(4))

  if (max > 80 && progress >= 0.992) {
    if (!xpFull.value) xpFull.value = true
    if (xpBurstArmed) {
      xpBurstArmed = false
      spawnXpBurst()
    }
  } else {
    if (progress < 0.985 && xpFull.value) xpFull.value = false
    if (progress < 0.88) xpBurstArmed = true
  }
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
    clearAllFx()
    xpBurstArmed = true
    xpFull.value = false
    nextTick(() => {
      playPageEnter()
      openDetailsForHash()
      syncAmbient()
      wrapInventoryIcons()
      startTypewriter()
      setupStatusPolling()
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

  // 点击首页 4 张 KPI 卡片时，强制重播不死图腾特效（含 360° 翻转与粒子爆散）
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

let cleanupClickSound = null

onMounted(() => {
  cleanupClickSound = installMcClickSound()
  narrowMql = window.matchMedia('(max-width: 1279px)')
  syncNarrow()
  narrowMql.addEventListener?.('change', syncNarrow)
  ensureSpriteAssets()
  syncAmbient()
  openDetailsForHash()
  wrapInventoryIcons()
  startTypewriter()
  setupStatusPolling()
  resizeFxCanvas()
  updateXpBar()
  window.addEventListener('hashchange', openDetailsForHash)
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  window.addEventListener('resize', resizeFxCanvas, { passive: true })
  document.addEventListener('toggle', onToggle, true)
  document.addEventListener('click', onDocClick)
  document.addEventListener('pointermove', onPointerMove, { passive: true })
  document.addEventListener('pointerover', onPointerOver, { passive: true })
})

onUnmounted(() => {
  cleanupClickSound?.()
  cleanupClickSound = null
  narrowMql?.removeEventListener?.('change', syncNarrow)
  narrowMql = null
  cancelPageEnter()
  closeLightbox()
  stopTypewriter(true)
  clearAllFx()
  if (statusTimer !== null) {
    clearInterval(statusTimer)
    statusTimer = null
  }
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
  window.removeEventListener('resize', resizeFxCanvas)
  document.removeEventListener('toggle', onToggle, true)
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('pointermove', onPointerMove)
  document.removeEventListener('pointerover', onPointerOver)
})
</script>

<template>
  <Layout>
    <template #layout-top>
      <div class="mc-xp-track" :class="{ 'is-full': xpFull }" aria-hidden="true">
        <div class="mc-xp-fill"></div>
      </div>
    </template>
    <template #nav-bar-content-after>
      <NavMusicPlayer variant="nav" />
      <NavMuteSwitch variant="nav" />
      <NavLangSwitch variant="nav" />
    </template>
    <template #nav-screen-content-after>
      <div class="mc-screen-audio-group">
        <NavMusicPlayer variant="screen" />
        <NavMuteSwitch variant="screen" />
        <NavLangSwitch variant="screen" />
      </div>
    </template>
    <template #aside-outline-after>
      <RankAsideCard v-if="!isNarrow" />
    </template>
    <template #doc-footer-before>
      <div
        v-if="isNarrow && frontmatter.pageClass === 'mc-home'"
        class="mc-rank-inline-slot"
      >
        <RankAsideCard />
      </div>
    </template>
    <template #not-found>
      <div class="mc-404">
        <div class="mc-404-card">
          <div class="mc-404-slot">
            <img
              src="/icons/item__recovery_compass_00.png"
              class="mc-icon"
              :alt="isEn ? 'Recovery Compass' : '追溯指针'"
              width="48"
              height="48"
            />
          </div>
          <div class="mc-404-code">404</div>
          <h1 class="mc-404-title">{{ isEn ? 'You seem lost' : '你好像迷路了' }}</h1>
          <p class="mc-404-desc">
            {{
              isEn
                ? 'No chunks are loaded at these coordinates. Return home or search the docs.'
                : '这个坐标没有加载任何区块。可以回到主页，或直接搜索你要查找的文档。'
            }}
          </p>
          <div class="mc-404-actions">
            <a :href="isEn ? '/en/' : '/'" class="mc-404-btn primary">
              {{ isEn ? 'Back to Wiki Home' : '返回 Wiki 主页' }}
            </a>
            <button type="button" class="mc-404-btn" @click="openSearch">
              {{ isEn ? 'Search Docs' : '搜索文档' }}
            </button>
          </div>
        </div>
      </div>
    </template>
  </Layout>
  <JukeboxChestModal />
  <Teleport to="body">
    <canvas ref="fxCanvas" class="mc-fx-canvas" aria-hidden="true"></canvas>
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
