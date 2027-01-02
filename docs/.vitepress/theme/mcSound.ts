/**
 * 原版 Minecraft UI 音效（源自 26.4.1 客户端）：
 * - ui_click.mp3      : 按钮点击声（random/click_stereo.ogg）
 * - chest_open.mp3    : 打开箱子声（random/chestopen.ogg）
 * - chest_close.mp3   : 关闭箱子声（random/chestclosed.ogg）
 *
 * 使用 Web Audio API（AudioBufferSourceNode）实现 <5ms 零延迟播放，支持连续点击叠加，
 * 自动遵循全站静音开关，不支持 Web Audio 时回退至 HTMLAudioElement。
 */
import { isMuted } from './mcAudioState'

const SFX_URLS = {
  click: '/sounds/ui_click.mp3',
  chestOpen: '/sounds/chest_open.mp3',
  chestClose: '/sounds/chest_close.mp3',
} as const

type SfxKey = keyof typeof SFX_URLS

const SFX_VOLUMES: Record<SfxKey, number> = {
  click: 0.42,
  chestOpen: 0.52,
  chestClose: 0.52,
}

const MIN_CLICK_INTERVAL_MS = 36

const CLICKABLE_SELECTOR = [
  'button',
  'a[href]',
  'summary',
  '[role="button"]',
  '[role="switch"]',
  '[role="tab"]',
  '.vp-doc .mc-kpi-card',
  '.vp-doc .feature-shot img',
  '.VPSidebarItem .caret',
].join(', ')

let audioCtx: AudioContext | null = null
const rawBytesMap: Partial<Record<SfxKey, Promise<ArrayBuffer | null>>> = {}
const decodedMap: Partial<Record<SfxKey, AudioBuffer | null>> = {}
const decodePromiseMap: Partial<Record<SfxKey, Promise<AudioBuffer | null>>> = {}
let lastClickAt = 0

function isSfxDisabled(): boolean {
  if (isMuted.value) return true
  try {
    return window.localStorage.getItem('mc-wiki-muted') === '1'
  } catch {
    return false
  }
}

function prefetchRaw(key: SfxKey): Promise<ArrayBuffer | null> {
  if (!rawBytesMap[key]) {
    rawBytesMap[key] = fetch(SFX_URLS[key], { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .catch(() => null)
  }
  return rawBytesMap[key]!
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (audioCtx) return audioCtx
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  try {
    audioCtx = new Ctor()
  } catch {
    audioCtx = null
  }
  return audioCtx
}

async function ensureBuffer(ctx: AudioContext, key: SfxKey): Promise<AudioBuffer | null> {
  if (decodedMap[key]) return decodedMap[key]!
  if (!decodePromiseMap[key]) {
    decodePromiseMap[key] = prefetchRaw(key)
      .then((buf) => (buf ? ctx.decodeAudioData(buf.slice(0)) : null))
      .then((decoded) => {
        decodedMap[key] = decoded
        return decoded
      })
      .catch(() => null)
  }
  return decodePromiseMap[key]!
}

function playFallbackElement(key: SfxKey): void {
  try {
    const el = new Audio(SFX_URLS[key])
    el.volume = SFX_VOLUMES[key]
    const p = el.play()
    if (p && typeof p.catch === 'function') p.catch(() => {})
  } catch {
    // 忽略浏览器策略或无音频设备错误
  }
}

function playBuffer(ctx: AudioContext, buf: AudioBuffer, vol: number): void {
  try {
    const src = ctx.createBufferSource()
    src.buffer = buf
    const gain = ctx.createGain()
    gain.gain.value = vol
    src.connect(gain)
    gain.connect(ctx.destination)
    src.start(0)
  } catch {
    // 回退忽略
  }
}

function playSfx(key: SfxKey): void {
  if (typeof window === 'undefined' || isSfxDisabled()) return

  const ctx = getAudioContext()
  if (!ctx) {
    playFallbackElement(key)
    return
  }

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }

  const cached = decodedMap[key]
  if (cached) {
    playBuffer(ctx, cached, SFX_VOLUMES[key])
    return
  }

  ensureBuffer(ctx, key).then((buf) => {
    if (buf) playBuffer(ctx, buf, SFX_VOLUMES[key])
    else playFallbackElement(key)
  })
}

export function playMcClickSound(): void {
  if (typeof window === 'undefined' || isSfxDisabled()) return
  const now = performance.now()
  if (now - lastClickAt < MIN_CLICK_INTERVAL_MS) return
  lastClickAt = now
  playSfx('click')
}

export function playMcChestSound(kind: 'open' | 'close'): void {
  playSfx(kind === 'open' ? 'chestOpen' : 'chestClose')
}

function warmUpOnFirstPointerDown(): void {
  if (isSfxDisabled()) return
  const ctx = getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  void ensureBuffer(ctx, 'click')
  void ensureBuffer(ctx, 'chestOpen')
  void ensureBuffer(ctx, 'chestClose')
}

function isDisabledElement(el: Element): boolean {
  if (el instanceof HTMLButtonElement && el.disabled) return true
  if (el.getAttribute('aria-disabled') === 'true') return true
  return false
}

export function installMcClickSound(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {}
  }

  const idleTimer = window.setTimeout(() => {
    void prefetchRaw('click')
    void prefetchRaw('chestOpen')
    void prefetchRaw('chestClose')
  }, 260)

  const onPointerDown = (event: PointerEvent) => {
    if (!event.isTrusted) return
    warmUpOnFirstPointerDown()
  }

  const onClick = (event: MouseEvent) => {
    if (!event.isTrusted) return
    const target = event.target
    if (!(target instanceof Element)) return
    if (target.closest('.mc-piston-stage')) return
    // 箱子按钮自有原版开关箱音效，避免叠加普通点击声
    if (target.closest('[data-mc-sfx="custom"]')) return

    const selection = window.getSelection()?.toString()
    if (selection && selection.length > 0) return

    const clickable = target.closest(CLICKABLE_SELECTOR)
    if (!clickable || isDisabledElement(clickable)) return

    playMcClickSound()
  }

  document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })
  document.addEventListener('click', onClick, true)

  return () => {
    window.clearTimeout(idleTimer)
    document.removeEventListener('pointerdown', onPointerDown, true)
    document.removeEventListener('click', onClick, true)
  }
}
