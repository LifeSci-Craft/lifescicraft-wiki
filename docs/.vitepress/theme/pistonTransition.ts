/**
 * 一排原版 1:1 正方形活塞「盾构机 / 飞行器」逐格推进转场。
 *
 * 严格还原 Minecraft 盾构机双阶段蠕动周期（每格 = B × B px，木杆最大伸出永远只有 1 格）：
 *   1. 推（Extend） ：红石块与活塞底座原地不动，红石通电闪烁，木杆伸出 1B，
 *                     活塞头把本行旧页面向右推走 +1B。
 *   2. 跟（Advance）：旧页面与活塞头原地锁住，红石块与活塞底座向前跟进 +1B 收拢木杆，
 *                     恢复紧凑正方形机身，准备下一格推进。
 *
 * 性能优化：全舞台由单个统一 requestAnimationFrame 时间轴驱动红石通电与轻量 Canvas 火花渲染，
 * 避免单次转场创建数百个 setTimeout 与数百个火花 DOM 节点。
 */

const TARGET_BLOCK_SIZE = 96

interface SparkParticle {
  x0: number
  y0: number
  dx: number
  dy: number
  size: number
  bornAt: number
  dur: number
}

interface RowRuntime {
  rowTop: number
  startDelay: number
  msPerCycle: number
  totalDur: number
  started: boolean
  rsActive: boolean
  lastSparkStep: number
  oldStrip: HTMLElement
  head: HTMLElement
  rig: HTMLElement
  shaft: HTMLElement
  rs: HTMLElement
}

let activeCleanup: (() => void) | null = null

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

function normalizeRoute(href: string): string {
  try {
    const u = new URL(href, window.location.href)
    return u.pathname.replace(/\/+$/, '') || '/'
  } catch {
    return href.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/'
  }
}

function getContentBounds() {
  const sidebar = document.querySelector('.VPSidebar')
  const nav = document.querySelector('.VPNavBar')
  const top = nav ? Math.max(0, Math.round(nav.getBoundingClientRect().bottom)) : 64

  let left = 0
  if (sidebar && window.innerWidth >= 960) {
    const sr = sidebar.getBoundingClientRect()
    if (sr.width > 0 && sr.right > 0 && sr.left < window.innerWidth) {
      left = Math.max(0, Math.round(sr.right))
    }
  }
  return {
    top,
    left,
    width: Math.max(320, window.innerWidth - left),
    height: Math.max(240, window.innerHeight - top),
  }
}

function createCleanClone(vpContent: HTMLElement): HTMLElement {
  const cloned = vpContent.cloneNode(true) as HTMLElement
  cloned.removeAttribute('id')
  cloned.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'))
  cloned.querySelectorAll('script, canvas').forEach((el) => el.remove())
  cloned.style.margin = '0'
  cloned.style.paddingLeft = '0'
  cloned.style.paddingRight = '0'
  return cloned
}

function buildCrawlerKeyframes(stepCount: number, B: number) {
  const frontFrames: Keyframe[] = []
  const rigFrames: Keyframe[] = []
  const rodFrames: Keyframe[] = []

  const EASE_SNAP = 'cubic-bezier(0.2, 0.9, 0.3, 1)'

  frontFrames.push({ transform: 'translateX(0px)', offset: 0 })
  rigFrames.push({ transform: 'translateX(0px)', offset: 0 })
  rodFrames.push({ transform: 'translateX(0px)', width: '0px', opacity: 0, offset: 0 })

  for (let k = 0; k < stepCount; k += 1) {
    const base = k / stepCount
    const span = 1 / stepCount
    const tPushEnd = base + span * 0.36
    const tHold1 = base + span * 0.48
    const tCrawlEnd = base + span * 0.84
    const tEnd = (k + 1) / stepCount

    const prevX = k * B
    const nextX = (k + 1) * B

    // 阶段 1：推（front +1B，rig 留在 prevX，木杆伸长至 1B）
    frontFrames.push({ transform: `translateX(${nextX}px)`, offset: tPushEnd, easing: EASE_SNAP })
    rigFrames.push({ transform: `translateX(${prevX}px)`, offset: tPushEnd })
    rodFrames.push({ transform: `translateX(${prevX}px)`, width: `${B}px`, opacity: 1, offset: tPushEnd, easing: EASE_SNAP })

    // 停顿 1：清晰展示 1 格木杆伸出状态
    frontFrames.push({ transform: `translateX(${nextX}px)`, offset: tHold1 })
    rigFrames.push({ transform: `translateX(${prevX}px)`, offset: tHold1 })
    rodFrames.push({ transform: `translateX(${prevX}px)`, width: `${B}px`, opacity: 1, offset: tHold1 })

    // 阶段 2：跟（front 锁在 nextX，rig 追上至 nextX，木杆随机身合拢收为 0）
    frontFrames.push({ transform: `translateX(${nextX}px)`, offset: tCrawlEnd })
    rigFrames.push({ transform: `translateX(${nextX}px)`, offset: tCrawlEnd, easing: EASE_SNAP })
    rodFrames.push({ transform: `translateX(${nextX}px)`, width: '0px', opacity: 1, offset: tCrawlEnd, easing: EASE_SNAP })

    // 停顿 2：机身紧凑贴合（严格 1:1 正方形红石块 + 1:1 正方形活塞）
    if (k < stepCount - 1) {
      frontFrames.push({ transform: `translateX(${nextX}px)`, offset: tEnd })
      rigFrames.push({ transform: `translateX(${nextX}px)`, offset: tEnd })
      rodFrames.push({ transform: `translateX(${nextX}px)`, width: '0px', opacity: 0, offset: tEnd })
    }
  }

  const finalX = stepCount * B
  frontFrames.push({ transform: `translateX(${finalX}px)`, offset: 1 })
  rigFrames.push({ transform: `translateX(${finalX}px)`, offset: 1 })
  rodFrames.push({ transform: `translateX(${finalX}px)`, width: '0px', opacity: 0, offset: 1 })

  return { frontFrames, rigFrames, rodFrames }
}

export function triggerPistonTransition(targetHref: string): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  if (prefersReducedMotion()) return
  // 手机窄屏跳过多行整页 DOM 克隆，交由轻量淡入切页避免低配设备掉帧
  if (window.innerWidth < 640) return
  if (normalizeRoute(targetHref) === normalizeRoute(window.location.href)) return

  const vpContent = document.getElementById('VPContent')
  if (!(vpContent instanceof HTMLElement)) return

  if (activeCleanup) {
    activeCleanup()
    activeCleanup = null
  }

  const { top, left, width, height } = getContentBounds()
  const contentRect = vpContent.getBoundingClientRect()
  const baseClone = createCleanClone(vpContent)

  const rowCount = Math.max(6, Math.min(11, Math.ceil(height / TARGET_BLOCK_SIZE)))
  const B = Math.max(48, Math.round(height / rowCount))
  const stageH = Math.min(height, Math.max(height, rowCount * B))

  // 原版 16×16 比例
  const rsW = B
  const bodyW = Math.round(B * 0.75)
  const headW = B - bodyW
  const shaftH = Math.round(B * 0.25)
  const rigTotalW = rsW + bodyW
  const stepCount = Math.ceil((width + 2 * B) / B)

  const stage = document.createElement('div')
  stage.className = 'mc-piston-stage'
  stage.setAttribute('aria-hidden', 'true')
  stage.style.top = `${top}px`
  stage.style.left = `${left}px`
  stage.style.width = `${width}px`
  stage.style.height = `${stageH}px`

  // 单张轻量火花画布
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const sparksCanvas = document.createElement('canvas')
  sparksCanvas.className = 'mc-piston-sparks-canvas'
  sparksCanvas.width = Math.round(width * dpr)
  sparksCanvas.height = Math.round(stageH * dpr)
  const sparksCtx = sparksCanvas.getContext('2d')
  if (sparksCtx) {
    sparksCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    sparksCtx.imageSmoothingEnabled = false
  }

  const anims: Animation[] = []
  let rafId = 0
  let cleaned = false

  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    if (rafId) {
      window.cancelAnimationFrame(rafId)
      rafId = 0
    }
    anims.forEach((a) => a.cancel())
    sparksCanvas.width = 0
    sparksCanvas.height = 0
    stage.remove()
    if (activeCleanup === cleanup) activeCleanup = null
  }
  activeCleanup = cleanup

  const { frontFrames, rigFrames, rodFrames } = buildCrawlerKeyframes(stepCount, B)

  // Fisher-Yates 洗牌随机决定每行活塞启动顺序
  const shuffledOrder = Array.from({ length: rowCount }, (_, i) => i)
  for (let i = shuffledOrder.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffledOrder[i], shuffledOrder[j]] = [shuffledOrder[j], shuffledOrder[i]]
  }
  const rank = new Array<number>(rowCount)
  shuffledOrder.forEach((rowIdx, orderPos) => {
    rank[rowIdx] = orderPos
  })

  const rows: RowRuntime[] = []
  let maxEnd = 0

  for (let i = 0; i < rowCount; i += 1) {
    const rowTop = i * B
    const startDelay = 16 + rank[i] * 32 + Math.round(Math.random() * 34)
    const msPerCycle = 78 + Math.round(Math.random() * 28)
    const totalDur = stepCount * msPerCycle
    if (startDelay + totalDur > maxEnd) maxEnd = startDelay + totalDur

    const row = document.createElement('div')
    row.className = 'mc-piston-row'
    row.style.top = `${rowTop}px`
    row.style.height = `${B}px`

    const oldStrip = document.createElement('div')
    oldStrip.className = 'mc-piston-strip'
    const inner = document.createElement('div')
    inner.className = 'mc-piston-strip-inner'
    inner.style.transform = `translateY(${Math.round(contentRect.top - top - rowTop)}px)`
    inner.style.paddingLeft = `${Math.max(0, Math.round(contentRect.left - left))}px`
    inner.style.width = `${Math.round(contentRect.width)}px`
    inner.appendChild(i === rowCount - 1 ? baseClone : (baseClone.cloneNode(true) as HTMLElement))
    oldStrip.appendChild(inner)

    const rig = document.createElement('div')
    rig.className = 'mc-piston-unit'
    rig.style.left = `${-2 * B}px`
    rig.style.width = `${rigTotalW}px`
    rig.style.height = `${B}px`

    const rs = document.createElement('div')
    rs.className = 'mc-rs-cell'
    rs.style.width = `${rsW}px`
    rs.style.height = `${B}px`
    rs.innerHTML = '<img src="/icons/piston/redstone_block.png" alt="" />'

    const body = document.createElement('div')
    body.className = 'mc-piston-body-cell'
    body.style.width = `${bodyW}px`
    body.style.height = `${B}px`
    body.innerHTML = '<img src="/icons/piston/piston_body_right.png" alt="" />'

    rig.appendChild(rs)
    rig.appendChild(body)

    const shaft = document.createElement('div')
    shaft.className = 'mc-piston-rod'
    shaft.style.left = `${-headW}px`
    shaft.style.height = `${shaftH}px`
    shaft.style.backgroundSize = `${B}px ${shaftH}px`

    const head = document.createElement('div')
    head.className = 'mc-piston-head-cell'
    head.style.left = `${-headW}px`
    head.style.width = `${headW}px`
    head.style.height = `${B}px`
    head.innerHTML = '<img src="/icons/piston/piston_head_right.png" alt="" />'

    row.appendChild(oldStrip)
    row.appendChild(shaft)
    row.appendChild(head)
    row.appendChild(rig)
    stage.appendChild(row)

    rows.push({
      rowTop,
      startDelay,
      msPerCycle,
      totalDur,
      started: false,
      rsActive: false,
      lastSparkStep: -1,
      oldStrip,
      head,
      rig,
      shaft,
      rs,
    })
  }

  stage.appendChild(sparksCanvas)
  document.body.appendChild(stage)

  const sparks: SparkParticle[] = []
  const t0 = performance.now()

  const emitSparks = (x: number, y: number, now: number) => {
    if (x < 0 || x > width) return
    for (let s = 0; s < 3; s += 1) {
      const angle = (Math.random() - 0.5) * Math.PI * 1.4
      const dist = 10 + Math.random() * 20
      sparks.push({
        x0: x,
        y0: y,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist + 7,
        size: 4 + Math.round(Math.random() * 3),
        bornAt: now,
        dur: 200 + Math.random() * 120,
      })
    }
  }

  const tick = (now: number) => {
    if (cleaned) return
    const elapsedTotal = now - t0

    for (let i = 0; i < rows.length; i += 1) {
      const r = rows[i]
      const rowElapsed = elapsedTotal - r.startDelay
      if (rowElapsed < 0) continue

      if (!r.started) {
        r.started = true
        const timing: KeyframeAnimationOptions = {
          duration: r.totalDur,
          easing: 'linear',
          fill: 'forwards',
        }
        anims.push(
          r.oldStrip.animate(frontFrames, timing),
          r.head.animate(frontFrames, timing),
          r.rig.animate(rigFrames, timing),
          r.shaft.animate(rodFrames, timing),
        )
      }

      if (rowElapsed < r.totalDur) {
        const stepIdx = Math.min(stepCount - 1, Math.floor(rowElapsed / r.msPerCycle))
        const cycleFrac = (rowElapsed - stepIdx * r.msPerCycle) / r.msPerCycle
        const wantActive = cycleFrac < 0.45
        if (wantActive !== r.rsActive) {
          r.rsActive = wantActive
          r.rs.classList.toggle('is-active', wantActive)
        }
        if (stepIdx > r.lastSparkStep) {
          r.lastSparkStep = stepIdx
          emitSparks(stepIdx * B - B, r.rowTop + B / 2, now)
        }
      } else if (r.rsActive) {
        r.rsActive = false
        r.rs.classList.remove('is-active')
      }
    }

    if (sparksCtx) {
      sparksCtx.clearRect(0, 0, width, stageH)
      let writeIdx = 0
      for (let i = 0; i < sparks.length; i += 1) {
        const sp = sparks[i]
        const t = (now - sp.bornAt) / sp.dur
        if (t >= 1) continue
        // 等效 cubic-bezier(0.22, 1, 0.36, 1) 快启缓收
        const ease = 1 - Math.pow(1 - Math.max(0, t), 3)
        const scale = 1 - 0.8 * ease
        const sz = Math.max(1, sp.size * scale)
        const x = sp.x0 + sp.dx * ease - sz / 2
        const y = sp.y0 + sp.dy * ease - sz / 2
        sparksCtx.globalAlpha = 1 - ease
        sparksCtx.shadowColor = '#ff2e1f'
        sparksCtx.shadowBlur = 8
        sparksCtx.fillStyle = '#ff4a3d'
        sparksCtx.fillRect(Math.round(x), Math.round(y), Math.round(sz), Math.round(sz))
        sparks[writeIdx] = sp
        writeIdx += 1
      }
      sparks.length = writeIdx
      sparksCtx.globalAlpha = 1
      sparksCtx.shadowBlur = 0
    }

    if (elapsedTotal >= maxEnd + 80) {
      cleanup()
      return
    }
    rafId = window.requestAnimationFrame(tick)
  }

  rafId = window.requestAnimationFrame(tick)
}
