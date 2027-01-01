/**
 * 一排原版 1:1 正方形活塞「盾构机 / 飞行器」逐格推进转场。
 *
 * 严格还原 Minecraft 盾构机双阶段蠕动周期（每格 = B × B px，木杆最大伸出永远只有 1 格）：
 *   1. 推（Extend） ：红石块与活塞底座原地不动，红石通电闪烁，木杆伸出 1B，
 *                     活塞头把本行旧页面向右推走 +1B。
 *   2. 跟（Advance）：旧页面与活塞头原地锁住，红石块与活塞底座向前跟进 +1B 收拢木杆，
 *                     恢复紧凑正方形机身，准备下一格推进。
 *
 * 每行按各自独立的延时与节奏（波浪感 + 随机抖动）逐格蠕动穿越屏幕，
 * 推完旧页面后整台盾构机顺势从右侧退场，露出背后的新页面。
 */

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

function spawnRowSparks(container: HTMLElement, x: number, y: number) {
  if (x < 0 || x > container.clientWidth) return
  for (let i = 0; i < 3; i += 1) {
    const dot = document.createElement('span')
    dot.className = 'mc-piston-spark'
    const angle = (Math.random() - 0.5) * Math.PI * 1.4
    const dist = 10 + Math.random() * 20
    const size = 4 + Math.round(Math.random() * 3)
    dot.style.width = `${size}px`
    dot.style.height = `${size}px`
    dot.style.left = `${Math.round(x)}px`
    dot.style.top = `${Math.round(y)}px`
    container.appendChild(dot)
    dot.animate(
      [
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
        {
          transform: `translate(calc(-50% + ${Math.round(Math.cos(angle) * dist)}px), calc(-50% + ${Math.round(
            Math.sin(angle) * dist + 7,
          )}px)) scale(0.2)`,
          opacity: 0,
        },
      ],
      { duration: 200 + Math.random() * 120, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' },
    )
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

/**
 * 为单个「推 1B → 顿 → 跟 1B → 顿」周期生成三轨同步关键帧：
 * - head & strip：前段快推 +1B，后段原地锁住等待机身跟进
 * - rig（红石块 + 底座）：前段原地发力，后段快进 +1B 追上活塞头
 * - rod（木杆）：位置跟随 rig 右缘，宽度 0 → 1B → 0（永远不超过 1 格！）
 */
function buildCrawlerKeyframes(stepCount: number, B: number) {
  const frontFrames: Keyframe[] = []
  const rigFrames: Keyframe[] = []
  const rodFrames: Keyframe[] = []

  const EASE_SNAP = 'cubic-bezier(0.2, 0.9, 0.3, 1)'

  // k=0 初始状态：旧页面在 x=0，整台盾构机藏在 [-2B, 0] 左侧紧贴旧页面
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
  // 手机窄屏跳过 6–11 份整页 DOM 克隆，交由轻量淡入切页避免低配设备掉帧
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

  // 严格正方形方块边长 B（整数像素，确保所有原版 16×16 贴图绝不变形）
  const targetB = window.innerWidth < 640 ? 64 : 96
  const rowCount = Math.max(6, Math.min(11, Math.ceil(height / targetB)))
  const B = Math.max(48, Math.round(height / rowCount))
  const totalCanvasH = Math.max(height, rowCount * B)

  // 原版 16×16 比例
  const rsW = B                       // 16/16 = 严格正方形红石块
  const bodyW = Math.round(B * 0.75)  // 12/16 = 活塞底座
  const headW = B - bodyW             //  4/16 = 活塞头（底座 + 头 = 严格 B×B 正方形）
  const shaftH = Math.round(B * 0.25) //  4/16 = 活塞木杆厚度
  const rigTotalW = rsW + bodyW       // 1.75B
  const stepCount = Math.ceil((width + 2 * B) / B) // 推完旧页面后整台盾构机完全驶出右侧

  const stage = document.createElement('div')
  stage.className = 'mc-piston-stage'
  stage.setAttribute('aria-hidden', 'true')
  stage.style.top = `${top}px`
  stage.style.left = `${left}px`
  stage.style.width = `${width}px`
  stage.style.height = `${Math.min(height, totalCanvasH)}px`

  const timers: number[] = []
  const anims: Animation[] = []
  let cleaned = false

  const cleanup = () => {
    if (cleaned) return
    cleaned = true
    timers.forEach((id) => window.clearTimeout(id))
    anims.forEach((a) => a.cancel())
    stage.remove()
    if (activeCleanup === cleanup) activeCleanup = null
  }
  activeCleanup = cleanup

  const { frontFrames, rigFrames, rodFrames } = buildCrawlerKeyframes(stepCount, B)

  // 每次转场用 Fisher-Yates 洗牌随机决定每行活塞启动顺序，并加快整体蠕动节奏
  const shuffledOrder = Array.from({ length: rowCount }, (_, i) => i)
  for (let i = shuffledOrder.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffledOrder[i], shuffledOrder[j]] = [shuffledOrder[j], shuffledOrder[i]]
  }
  const rank = new Array<number>(rowCount)
  shuffledOrder.forEach((rowIdx, orderPos) => {
    rank[rowIdx] = orderPos
  })
  const rowTimings = Array.from({ length: rowCount }, (_, i) => {
    const startDelay = 16 + rank[i] * 32 + Math.round(Math.random() * 34)
    const msPerCycle = 78 + Math.round(Math.random() * 28) // 每格「推+跟」78–106ms，利落清晰
    const totalDur = stepCount * msPerCycle
    return { startDelay, msPerCycle, totalDur }
  })

  const maxEnd = Math.max(...rowTimings.map((t) => t.startDelay + t.totalDur))

  for (let i = 0; i < rowCount; i += 1) {
    const rowTop = i * B

    const row = document.createElement('div')
    row.className = 'mc-piston-row'
    row.style.top = `${rowTop}px`
    row.style.height = `${B}px`

    // 旧页面本行水平条带（高度严格 B px）
    const oldStrip = document.createElement('div')
    oldStrip.className = 'mc-piston-strip'
    const inner = document.createElement('div')
    inner.className = 'mc-piston-strip-inner'
    inner.style.transform = `translateY(${Math.round(contentRect.top - top - rowTop)}px)`
    inner.style.paddingLeft = `${Math.max(0, Math.round(contentRect.left - left))}px`
    inner.style.width = `${Math.round(contentRect.width)}px`
    inner.appendChild(i === rowCount - 1 ? baseClone : (baseClone.cloneNode(true) as HTMLElement))
    oldStrip.appendChild(inner)

    // 盾构机机身（左侧严格 1:1 红石块 + 12:16 活塞底座），初始位于 [-2B, -0.25B]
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

    // 1 格活塞木杆（始终从机身右缘 -headW 伸长至 head 左缘，最大宽度严格 = B）
    const shaft = document.createElement('div')
    shaft.className = 'mc-piston-rod'
    shaft.style.left = `${-headW}px`
    shaft.style.height = `${shaftH}px`
    shaft.style.backgroundSize = `${B}px ${shaftH}px`

    // 严格 4:16 活塞头，初始位于 [-0.25B, 0] 紧贴旧页面左边缘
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

    const { startDelay, msPerCycle, totalDur } = rowTimings[i]

    timers.push(
      window.setTimeout(() => {
        if (cleaned) return
        const timing: KeyframeAnimationOptions = {
          duration: totalDur,
          easing: 'linear',
          fill: 'forwards',
        }
        anims.push(
          oldStrip.animate(frontFrames, timing),
          head.animate(frontFrames, timing),
          rig.animate(rigFrames, timing),
          shaft.animate(rodFrames, timing),
        )

        // 每次「推」阶段点亮红石块并在红石块右侧冒出火花
        for (let k = 0; k < stepCount; k += 1) {
          const rsCenterX = k * B - B
          timers.push(
            window.setTimeout(() => {
              if (cleaned) return
              rs.classList.add('is-active')
              spawnRowSparks(stage, rsCenterX, rowTop + B / 2)
              timers.push(
                window.setTimeout(() => {
                  if (!cleaned) rs.classList.remove('is-active')
                }, Math.round(msPerCycle * 0.45)),
              )
            }, k * msPerCycle),
          )
        }
      }, startDelay),
    )
  }

  timers.push(window.setTimeout(cleanup, maxEnd + 80))
  document.body.appendChild(stage)
}
