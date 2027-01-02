import { ref } from 'vue'
import { getDocRoot, prefersReducedMotion } from './domHelpers'

interface XpParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  tile: number
  life: number
  maxLife: number
  phase: number
}

interface TotemParticle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  life: number
  maxLife: number
  r: number
  g: number
  b: number
}

const SLOT_ICON_SELECTOR = [
  '.vp-doc a.mc-card > img.mc-icon',
  '.vp-doc details.mc-section > summary > .mc-t > img.mc-icon',
  '.vp-doc .mc-head > img.mc-icon',
  '.vp-doc .mc-kpi-head > img.mc-kpi-icon',
].join(', ')

const TRIGGER_SELECTOR =
  '.vp-doc a.mc-card, .vp-doc details.mc-section > summary, .vp-doc .mc-head, .vp-doc .mc-kpi-card, .mc-slot'

/**
 * 经验阅读条、原版经验球 / 不死图腾粒子画布（按需分配显存，空闲 0×0 零占用）及物品栏图标翻转特效
 */
export function useParticlesAndTotem() {
  const fxCanvas = ref<HTMLCanvasElement | null>(null)
  const xpFull = ref(false)

  let fxRaf = 0
  let xpRaf = 0
  let xpBurstArmed = true
  let canvasAllocated = false

  let xpParticles: XpParticle[] = []
  let totemParticles: TotemParticle[] = []
  let xpOrbImg: HTMLImageElement | null = null
  let glitterImg: HTMLImageElement | null = null
  let tintCanvas: HTMLCanvasElement | null = null
  let tintCtx: CanvasRenderingContext2D | null = null

  const totemCooldowns = new WeakMap<HTMLElement, number>()
  const totemAnims = new WeakMap<HTMLImageElement, Animation>()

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

  const ensureCanvasSized = () => {
    const canvas = fxCanvas.value
    if (!canvas || typeof window === 'undefined') return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = window.innerWidth
    const h = window.innerHeight
    const targetW = Math.round(w * dpr)
    const targetH = Math.round(h * dpr)
    if (!canvasAllocated || canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW
      canvas.height = targetH
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        ctx.imageSmoothingEnabled = false
      }
      canvasAllocated = true
    }
  }

  const releaseCanvasMemory = () => {
    const canvas = fxCanvas.value
    if (!canvas || !canvasAllocated) return
    canvas.width = 0
    canvas.height = 0
    canvas.style.width = '0px'
    canvas.style.height = '0px'
    canvasAllocated = false
  }

  const clearAllFx = () => {
    if (fxRaf && typeof window !== 'undefined') {
      window.cancelAnimationFrame(fxRaf)
      fxRaf = 0
    }
    xpParticles = []
    totemParticles = []
    releaseCanvasMemory()
  }

  const drawTintedSprite = (
    dstCtx: CanvasRenderingContext2D,
    img: HTMLImageElement,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    dx: number,
    dy: number,
    size: number,
    r: number,
    g: number,
    b: number,
    alpha: number,
  ) => {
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
    dstCtx.drawImage(
      tintCanvas,
      0,
      0,
      sw,
      sh,
      Math.round(dx - size / 2),
      Math.round(dy - size / 2),
      size,
      size,
    )
    dstCtx.restore()
  }

  const ensureFxLoop = () => {
    if (fxRaf || typeof window === 'undefined') return
    ensureCanvasSized()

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

      if (xpOrbImg && xpOrbImg.complete && xpOrbImg.naturalWidth > 0) {
        const nextXp: XpParticle[] = []
        for (const p of xpParticles) {
          p.life += 1
          if (p.life >= p.maxLife) continue
          p.x += p.vx
          p.y += p.vy
          p.vx *= 0.988
          p.vy = p.vy * 0.992 + 0.062
          const t = p.life / p.maxLife
          const alpha = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28)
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

      if (glitterImg && glitterImg.complete && glitterImg.naturalWidth > 0) {
        const nextTotem: TotemParticle[] = []
        for (const p of totemParticles) {
          p.life += 1
          if (p.life >= p.maxLife) continue
          p.x += p.vx
          p.y += p.vy
          p.vx *= 0.96
          p.vy = p.vy * 0.96 + 0.042
          const t = p.life / p.maxLife
          const frame = Math.max(0, Math.min(7, Math.floor((1 - t) * 8)))
          const alpha = t < 0.65 ? 1 : Math.max(0, 1 - (t - 0.65) / 0.35)
          drawTintedSprite(ctx, glitterImg, frame * 8, 0, 8, 8, p.x, p.y, p.size, p.r, p.g, p.b, alpha)
          nextTotem.push(p)
        }
        totemParticles = nextTotem
      } else {
        totemParticles = []
      }

      if (xpParticles.length > 0 || totemParticles.length > 0) {
        fxRaf = window.requestAnimationFrame(tick)
      } else {
        fxRaf = 0
        releaseCanvasMemory()
      }
    }

    fxRaf = window.requestAnimationFrame(tick)
  }

  const wrapInventoryIcons = () => {
    if (typeof document === 'undefined') return
    getDocRoot()
      .querySelectorAll(SLOT_ICON_SELECTOR)
      .forEach((img) => {
        if (!(img instanceof HTMLImageElement)) return
        if (img.parentElement?.classList.contains('mc-slot')) return
        const slot = document.createElement('span')
        slot.className = 'mc-slot'
        img.parentNode?.insertBefore(slot, img)
        slot.appendChild(img)
      })
  }

  const spawnTotemParticles = (cx: number, cy: number) => {
    if (prefersReducedMotion()) return
    ensureSpriteAssets()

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

  const triggerTotemPop = (slot: HTMLElement, force = false) => {
    if (prefersReducedMotion()) return
    const img = slot.querySelector('img')
    if (!(img instanceof HTMLImageElement)) return

    const now = performance.now()
    const last = totemCooldowns.get(slot) || 0
    if (!force && now - last < 900) return
    totemCooldowns.set(slot, now)

    slot.classList.remove('is-totem-pop')
    void slot.offsetWidth
    slot.classList.add('is-totem-pop')
    window.setTimeout(() => slot.classList.remove('is-totem-pop'), 1850)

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

  const onPointerOver = (event: PointerEvent) => {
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

  const spawnXpBurst = () => {
    if (prefersReducedMotion() || typeof window === 'undefined') return
    ensureSpriteAssets()

    const width = window.innerWidth
    const navBar = document.querySelector('.VPNavBar')
    const barY = navBar ? navBar.getBoundingClientRect().bottom : 64
    const centers = [0.16, 0.35, 0.54, 0.72, 0.88].map((ratio) => width * ratio)

    for (let i = 0; i < 36; i += 1) {
      const clustered = i < 25
      const originX = clustered
        ? centers[i % centers.length] + (Math.random() - 0.5) * 44
        : Math.random() * width
      const tossUp = Math.random() < 0.6
      const vx = (Math.random() - 0.5) * (clustered ? 3.2 : 1.9)
      const vy = tossUp ? -(1.7 + Math.random() * 2.1) : 0.6 + Math.random() * 1.5
      xpParticles.push({
        x: originX,
        y: barY - 2,
        vx,
        vy,
        size: 14 + Math.round(Math.random() * 10),
        tile: Math.floor(Math.random() * 6),
        life: 0,
        maxLife: 92 + Math.floor(Math.random() * 52),
        phase: Math.random() * Math.PI * 2,
      })
    }
    ensureFxLoop()
  }

  const updateXpBar = () => {
    xpRaf = 0
    if (typeof document === 'undefined' || typeof window === 'undefined') return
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

  const requestXpUpdate = () => {
    if (xpRaf || typeof window === 'undefined') return
    xpRaf = window.requestAnimationFrame(updateXpBar)
  }

  const onWindowResize = () => {
    requestXpUpdate()
    if (fxRaf) {
      ensureCanvasSized()
    }
  }

  const resetXpOnNavigate = () => {
    clearAllFx()
    xpBurstArmed = true
    xpFull.value = false
  }

  const cancelPendingXpRaf = () => {
    if (xpRaf && typeof window !== 'undefined') {
      window.cancelAnimationFrame(xpRaf)
      xpRaf = 0
    }
  }

  return {
    fxCanvas,
    xpFull,
    ensureSpriteAssets,
    clearAllFx,
    wrapInventoryIcons,
    triggerTotemPop,
    onPointerOver,
    updateXpBar,
    requestXpUpdate,
    onWindowResize,
    resetXpOnNavigate,
    cancelPendingXpRaf,
  }
}
