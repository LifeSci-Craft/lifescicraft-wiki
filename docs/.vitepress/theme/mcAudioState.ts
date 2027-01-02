import { computed, ref } from 'vue'

export interface McTrack {
  id: string
  mcId: string
  category: 'ost' | 'disc'
  title: string
  artist: string
  src: string
  icon: string
  accent: string
  vinyl: string
  label1: string
  label2: string
  broken?: boolean
}

export const MC_TRACKS: McTrack[] = [
  // 经典 Minecraft 原声带
  {
    id: 'sweden',
    mcId: 'minecraft:music.game.sweden',
    category: 'ost',
    title: 'Sweden',
    artist: 'C418',
    src: '/music/sweden.mp3',
    icon: '/icons/discs/ost_sweden.png',
    accent: '#49c96d',
    vinyl: '#232429',
    label1: '#4cff5c',
    label2: '#2d9948',
  },
  {
    id: 'subwoofer_lullaby',
    mcId: 'minecraft:music.game.subwoofer_lullaby',
    category: 'ost',
    title: 'Subwoofer Lullaby',
    artist: 'C418',
    src: '/music/subwoofer_lullaby.mp3',
    icon: '/icons/discs/ost_subwoofer_lullaby.png',
    accent: '#e87846',
    vinyl: '#232429',
    label1: '#f0864b',
    label2: '#b84b27',
  },
  {
    id: 'wet_hands',
    mcId: 'minecraft:music.game.wet_hands',
    category: 'ost',
    title: 'Wet Hands',
    artist: 'C418',
    src: '/music/wet_hands.mp3',
    icon: '/icons/discs/ost_wet_hands.png',
    accent: '#6be07d',
    vinyl: '#232429',
    label1: '#a2f56b',
    label2: '#42b877',
  },
  {
    id: 'mice_on_venus',
    mcId: 'minecraft:music.game.mice_on_venus',
    category: 'ost',
    title: 'Mice on Venus',
    artist: 'C418',
    src: '/music/mice_on_venus.mp3',
    icon: '/icons/discs/ost_mice_on_venus.png',
    accent: '#f0cc42',
    vinyl: '#232429',
    label1: '#ffe666',
    label2: '#d99a1e',
  },
  {
    id: 'aria_math',
    mcId: 'minecraft:music.creative.aria_math',
    category: 'ost',
    title: 'Aria Math',
    artist: 'C418',
    src: '/music/aria_math.mp3',
    icon: '/icons/discs/ost_aria_math.png',
    accent: '#c47cf0',
    vinyl: '#232429',
    label1: '#df9eff',
    label2: '#8946d6',
  },

  // 全部 23 张原版 Minecraft 音乐唱片
  {
    id: 'disc_cat',
    mcId: 'minecraft:music_disc_cat',
    category: 'disc',
    title: 'cat',
    artist: 'C418',
    src: '/music/disc_cat.mp3',
    icon: '/icons/discs/music_disc_cat.png',
    accent: '#4cff00',
    vinyl: '#242529',
    label1: '#4cff00',
    label2: '#2d9e17',
  },
  {
    id: 'disc_otherside',
    mcId: 'minecraft:music_disc_otherside',
    category: 'disc',
    title: 'otherside',
    artist: 'Lena Raine',
    src: '/music/disc_otherside.mp3',
    icon: '/icons/discs/music_disc_otherside.png',
    accent: '#31c9e8',
    vinyl: '#242529',
    label1: '#31a2f2',
    label2: '#46e06a',
  },
  {
    id: 'disc_pigstep',
    mcId: 'minecraft:music_disc_pigstep',
    category: 'disc',
    title: 'Pigstep',
    artist: 'Lena Raine',
    src: '/music/disc_pigstep.mp3',
    icon: '/icons/discs/music_disc_pigstep.png',
    accent: '#f5a623',
    vinyl: '#682828',
    label1: '#fdf55f',
    label2: '#e97d15',
  },
  {
    id: 'disc_creator',
    mcId: 'minecraft:music_disc_creator',
    category: 'disc',
    title: 'Creator',
    artist: 'Lena Raine',
    src: '/music/disc_creator.mp3',
    icon: '/icons/discs/music_disc_creator.png',
    accent: '#53c28a',
    vinyl: '#468a67',
    label1: '#fff7d2',
    label2: '#e89d4c',
  },
  {
    id: 'disc_creator_music_box',
    mcId: 'minecraft:music_disc_creator_music_box',
    category: 'disc',
    title: 'Creator (Music Box)',
    artist: 'Lena Raine',
    src: '/music/disc_creator_music_box.mp3',
    icon: '/icons/discs/music_disc_creator_music_box.png',
    accent: '#d98159',
    vinyl: '#a85a3e',
    label1: '#fff7d2',
    label2: '#f6c86d',
  },
  {
    id: 'disc_relic',
    mcId: 'minecraft:music_disc_relic',
    category: 'disc',
    title: 'Relic',
    artist: 'Aaron Cherof',
    src: '/music/disc_relic.mp3',
    icon: '/icons/discs/music_disc_relic.png',
    accent: '#63d6f5',
    vinyl: '#693b30',
    label1: '#88e6ff',
    label2: '#1f7bd6',
  },
  {
    id: 'disc_precipice',
    mcId: 'minecraft:music_disc_precipice',
    category: 'disc',
    title: 'Precipice',
    artist: 'Aaron Cherof',
    src: '/music/disc_precipice.mp3',
    icon: '/icons/discs/music_disc_precipice.png',
    accent: '#d98d78',
    vinyl: '#64665f',
    label1: '#e09a86',
    label2: '#5cb899',
  },
  {
    id: 'disc_tears',
    mcId: 'minecraft:music_disc_tears',
    category: 'disc',
    title: 'Tears',
    artist: 'Amos Roddy',
    src: '/music/disc_tears.mp3',
    icon: '/icons/discs/music_disc_tears.png',
    accent: '#9fc3c3',
    vinyl: '#c8cbce',
    label1: '#ffffff',
    label2: '#7fa8a8',
  },
  {
    id: 'disc_lava_chicken',
    mcId: 'minecraft:music_disc_lava_chicken',
    category: 'disc',
    title: 'Lava Chicken',
    artist: 'Hyper Potions',
    src: '/music/disc_lava_chicken.mp3',
    icon: '/icons/discs/music_disc_lava_chicken.png',
    accent: '#ef4444',
    vinyl: '#2b2527',
    label1: '#fffff9',
    label2: '#de1d1d',
  },
  {
    id: 'disc_bounce',
    mcId: 'minecraft:music_disc_bounce',
    category: 'disc',
    title: 'Bounce',
    artist: 'fingerspit',
    src: '/music/disc_bounce.mp3',
    icon: '/icons/discs/music_disc_bounce.png',
    accent: '#e0bd8f',
    vinyl: '#262529',
    label1: '#fffffa',
    label2: '#d1af8a',
  },
  {
    id: 'disc_flurry',
    mcId: 'minecraft:music_disc_flurry',
    category: 'disc',
    title: 'Flurry',
    artist: 'Hyper Potions',
    src: '/music/disc_flurry.mp3',
    icon: '/icons/discs/music_disc_flurry.png',
    accent: '#7aa2f7',
    vinyl: '#252834',
    label1: '#fcfdff',
    label2: '#4f5ea8',
  },
  {
    id: 'disc_blocks',
    mcId: 'minecraft:music_disc_blocks',
    category: 'disc',
    title: 'blocks',
    artist: 'C418',
    src: '/music/disc_blocks.mp3',
    icon: '/icons/discs/music_disc_blocks.png',
    accent: '#e8684a',
    vinyl: '#242529',
    label1: '#f06e54',
    label2: '#c94128',
  },
  {
    id: 'disc_chirp',
    mcId: 'minecraft:music_disc_chirp',
    category: 'disc',
    title: 'chirp',
    artist: 'C418',
    src: '/music/disc_chirp.mp3',
    icon: '/icons/discs/music_disc_chirp.png',
    accent: '#ff3b3f',
    vinyl: '#242529',
    label1: '#ff2b2f',
    label2: '#a81216',
  },
  {
    id: 'disc_far',
    mcId: 'minecraft:music_disc_far',
    category: 'disc',
    title: 'far',
    artist: 'C418',
    src: '/music/disc_far.mp3',
    icon: '/icons/discs/music_disc_far.png',
    accent: '#8ef03c',
    vinyl: '#242529',
    label1: '#b6ff00',
    label2: '#00d97a',
  },
  {
    id: 'disc_mall',
    mcId: 'minecraft:music_disc_mall',
    category: 'disc',
    title: 'mall',
    artist: 'C418',
    src: '/music/disc_mall.mp3',
    icon: '/icons/discs/music_disc_mall.png',
    accent: '#9a75ff',
    vinyl: '#242529',
    label1: '#a884ff',
    label2: '#5d26f5',
  },
  {
    id: 'disc_mellohi',
    mcId: 'minecraft:music_disc_mellohi',
    category: 'disc',
    title: 'mellohi',
    artist: 'C418',
    src: '/music/disc_mellohi.mp3',
    icon: '/icons/discs/music_disc_mellohi.png',
    accent: '#cf66ff',
    vinyl: '#242529',
    label1: '#ffffff',
    label2: '#b200ff',
  },
  {
    id: 'disc_stal',
    mcId: 'minecraft:music_disc_stal',
    category: 'disc',
    title: 'stal',
    artist: 'C418',
    src: '/music/disc_stal.mp3',
    icon: '/icons/discs/music_disc_stal.png',
    accent: '#9ea3ad',
    vinyl: '#1e1f24',
    label1: '#696c75',
    label2: '#2e3036',
  },
  {
    id: 'disc_strad',
    mcId: 'minecraft:music_disc_strad',
    category: 'disc',
    title: 'strad',
    artist: 'C418',
    src: '/music/disc_strad.mp3',
    icon: '/icons/discs/music_disc_strad.png',
    accent: '#e8ecf2',
    vinyl: '#242529',
    label1: '#ffffff',
    label2: '#cfd5de',
  },
  {
    id: 'disc_wait',
    mcId: 'minecraft:music_disc_wait',
    category: 'disc',
    title: 'wait',
    artist: 'C418',
    src: '/music/disc_wait.mp3',
    icon: '/icons/discs/music_disc_wait.png',
    accent: '#73a5eb',
    vinyl: '#242529',
    label1: '#81a9e2',
    label2: '#4874b3',
  },
  {
    id: 'disc_ward',
    mcId: 'minecraft:music_disc_ward',
    category: 'disc',
    title: 'ward',
    artist: 'C418',
    src: '/music/disc_ward.mp3',
    icon: '/icons/discs/music_disc_ward.png',
    accent: '#59c953',
    vinyl: '#242529',
    label1: '#8ec600',
    label2: '#007a63',
  },
  {
    id: 'disc_13',
    mcId: 'minecraft:music_disc_13',
    category: 'disc',
    title: '13',
    artist: 'C418',
    src: '/music/disc_13.mp3',
    icon: '/icons/discs/music_disc_13.png',
    accent: '#ffd800',
    vinyl: '#242529',
    label1: '#ffffff',
    label2: '#ffd800',
  },
  {
    id: 'disc_5',
    mcId: 'minecraft:music_disc_5',
    category: 'disc',
    title: '5',
    artist: 'Samuel Åberg',
    src: '/music/disc_5.mp3',
    icon: '/icons/discs/music_disc_5.png',
    accent: '#29dfeb',
    vinyl: '#262b30',
    label1: '#29dfeb',
    label2: '#136b78',
  },
  {
    id: 'disc_11',
    mcId: 'minecraft:music_disc_11',
    category: 'disc',
    title: '11',
    artist: 'C418',
    src: '/music/disc_11.mp3',
    icon: '/icons/discs/music_disc_11.png',
    accent: '#7a7d85',
    vinyl: '#1b1b1e',
    label1: '#4d4d52',
    label2: '#141416',
    broken: true,
  },
]

export const TRACK_BY_ID: Record<string, McTrack> = Object.fromEntries(
  MC_TRACKS.map((t) => [t.id, t]),
)

export const CHEST_SLOT_COUNT = 36 // 9 列 × 4 行，与 MC 大箱子一致

const MUTE_KEY = 'mc-wiki-muted'
const BGM_KEY = 'mc-wiki-bgm'
const TRACK_KEY = 'mc-wiki-track'
const VOLUME_KEY = 'mc-wiki-volume'
export const REPEATER_VOLUMES = [100, 75, 50, 25, 0] as const
const DEFAULT_VOLUME = 50

export const isMuted = ref(false)       // 全局静音（中继器上方固定红石火把：控制全站音效 + 音乐）
export const volume = ref(DEFAULT_VOLUME) // 中继器 5 档：100 / 75 / 50 / 25 / 0（0% 仅音乐静音，不影响点击音效）
export const trackIndex = ref(0)
export const hasDiscInJukebox = ref(true)
export const isPlaying = ref(false)
export const wantPlaying = ref(true)
export const awaitingGesture = ref(false)
export const chestOpen = ref(false)
export const chestPeekOpen = ref(false)
export const currentTime = ref(0)
export const duration = ref(0)
export const isSeeking = ref(false)

export interface FlyingDiscState {
  id: number
  track: McTrack
  phase: 'eject' | 'insert'
  x: number
  y: number
  scale: number
  rotate: number
  opacity: number
}

export const flyingDisc = ref<FlyingDiscState | null>(null)
export const hiddenChestSlotIdx = ref<number | null>(null)
export const jukeboxDiscHidden = ref(false)
export const jukeboxLandPulse = ref(false)

/** 进度条拖拽/点跳时推送给唱盘的瞬时旋转冲量（正值顺时针加速，负值逆时针倒转） */
export const scrubImpulse = ref<{ seq: number; deltaDeg: number; boostVel: number }>({
  seq: 0,
  deltaDeg: 0,
  boostVel: 0,
})
let scrubSeq = 0

export function emitScrubImpulse(deltaDeg: number, boostVel: number): void {
  scrubSeq += 1
  scrubImpulse.value = { seq: scrubSeq, deltaDeg, boostVel }
}

/** 跨组件共享的唱片拖拽状态（支持顶栏唱片机 ⇄ 下拉大箱子双向拖放） */
export type ActiveDrag =
  | { kind: 'jukebox'; trackId: string; handled: boolean }
  | { kind: 'chest'; slotIdx: number; trackId: string; handled: boolean }
  | null

export const activeDrag = ref<ActiveDrag>(null)
export const jukeboxDropOver = ref(false)

/**
 * 箱子 36 格状态：存放曲目 ID 或 null（空位）。
 * 装入唱片机的那张唱片会被从箱子里「取出」，弹回箱子时放回空位。
 */
export const chestSlots = ref<(string | null)[]>([])

export const currentTrack = computed<McTrack | null>(() =>
  hasDiscInJukebox.value ? MC_TRACKS[trackIndex.value] || MC_TRACKS[0] : null,
)

let audioEl: HTMLAudioElement | null = null
let initialized = false
let gestureBound = false

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    // 隐私模式下忽略写入失败
  }
}

function buildInitialChestSlots(activeTrackId: string | null): (string | null)[] {
  const slots: (string | null)[] = new Array(CHEST_SLOT_COUNT).fill(null)
  MC_TRACKS.forEach((t, i) => {
    if (i < CHEST_SLOT_COUNT) {
      slots[i] = t.id === activeTrackId ? null : t.id
    }
  })
  return slots
}

function findHomeOrEmptySlot(slots: (string | null)[], trackId: string): number {
  const homeIdx = MC_TRACKS.findIndex((t) => t.id === trackId)
  if (homeIdx >= 0 && homeIdx < slots.length && slots[homeIdx] === null) {
    return homeIdx
  }
  return slots.findIndex((s) => s === null)
}

function syncChestForJukeboxChange(prevId: string | null, nextId: string | null): void {
  const slots = [...chestSlots.value]
  if (slots.length !== CHEST_SLOT_COUNT) {
    chestSlots.value = buildInitialChestSlots(nextId)
    return
  }
  if (nextId) {
    const existingIdx = slots.indexOf(nextId)
    if (existingIdx !== -1) slots[existingIdx] = null
  }
  if (prevId && prevId !== nextId && !slots.includes(prevId)) {
    const emptyIdx = findHomeOrEmptySlot(slots, prevId)
    if (emptyIdx !== -1) slots[emptyIdx] = prevId
  }
  chestSlots.value = slots
}

function bindFirstGestureAutoplay(): void {
  if (gestureBound || typeof document === 'undefined') return
  gestureBound = true

  const tryResume = (event: Event) => {
    if (!event.isTrusted) return
    unbind()
    if (!wantPlaying.value || isMuted.value || !hasDiscInJukebox.value) {
      awaitingGesture.value = false
      return
    }
    void attemptPlay()
  }

  const unbind = () => {
    gestureBound = false
    document.removeEventListener('pointerdown', tryResume, true)
    document.removeEventListener('keydown', tryResume, true)
  }

  document.addEventListener('pointerdown', tryResume, { capture: true, passive: true })
  document.addEventListener('keydown', tryResume, { capture: true, passive: true })
}

export const effectiveBgmMuted = computed(() => isMuted.value || volume.value <= 0)

function snapToRepeaterVolume(val: number): number {
  let best: number = REPEATER_VOLUMES[2]
  let bestDiff = Infinity
  for (const v of REPEATER_VOLUMES) {
    const d = Math.abs(v - val)
    if (d < bestDiff) {
      bestDiff = d
      best = v
    }
  }
  return best
}

function applyAudioVolume(): void {
  if (!audioEl) return
  audioEl.volume = Math.max(0, Math.min(1, volume.value / 100))
  audioEl.muted = effectiveBgmMuted.value
}

function ensureAudio(): HTMLAudioElement | null {
  if (typeof window === 'undefined' || typeof Audio === 'undefined') return null
  if (audioEl) return audioEl

  const el = new Audio()
  el.preload = 'metadata'
  el.src = (MC_TRACKS[trackIndex.value] || MC_TRACKS[0]).src
  audioEl = el
  applyAudioVolume()

  el.addEventListener('play', () => {
    isPlaying.value = true
    awaitingGesture.value = false
  })
  el.addEventListener('pause', () => {
    isPlaying.value = false
  })
  el.addEventListener('loadedmetadata', () => {
    duration.value = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0
  })
  el.addEventListener('durationchange', () => {
    duration.value = Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0
  })
  el.addEventListener('timeupdate', () => {
    if (!isSeeking.value) {
      currentTime.value = Number.isFinite(el.currentTime) ? el.currentTime : 0
    }
  })
  el.addEventListener('ended', () => {
    nextTrack(true)
  })
  el.addEventListener('error', () => {
    isPlaying.value = false
  })

  return el
}

async function attemptPlay(): Promise<boolean> {
  if (!hasDiscInJukebox.value) return false
  const el = ensureAudio()
  if (!el) return false
  applyAudioVolume()
  try {
    await el.play()
    isPlaying.value = true
    awaitingGesture.value = false
    return true
  } catch {
    isPlaying.value = false
    if (wantPlaying.value && !isMuted.value && hasDiscInJukebox.value) {
      awaitingGesture.value = true
      bindFirstGestureAutoplay()
    }
    return false
  }
}

export function initMcAudio(): void {
  if (initialized || typeof window === 'undefined') return
  initialized = true

  isMuted.value = readStorage(MUTE_KEY) === '1'
  const rawVol = readStorage(VOLUME_KEY)
  const savedVol = Number(rawVol)
  if (rawVol !== null && Number.isFinite(savedVol) && savedVol >= 0) {
    volume.value = snapToRepeaterVolume(savedVol)
  } else {
    volume.value = DEFAULT_VOLUME
  }

  const savedBgm = readStorage(BGM_KEY)
  wantPlaying.value = savedBgm !== 'paused'

  const savedTrack = Number(readStorage(TRACK_KEY))
  if (Number.isInteger(savedTrack) && savedTrack >= 0 && savedTrack < MC_TRACKS.length) {
    trackIndex.value = savedTrack
  }

  hasDiscInJukebox.value = true
  chestSlots.value = buildInitialChestSlots(MC_TRACKS[trackIndex.value].id)
  ensureAudio()

  if (wantPlaying.value && !effectiveBgmMuted.value) {
    void attemptPlay()
  }
}

export function setVolume(nextVal: number): void {
  const snapped = snapToRepeaterVolume(nextVal)
  volume.value = snapped
  writeStorage(VOLUME_KEY, String(snapped))

  // 调节音乐档位（含 0% 仅音乐静音）时自动解除全局静音，确保点击音效不受影响
  if (isMuted.value) {
    isMuted.value = false
    writeStorage(MUTE_KEY, '0')
  }
  applyAudioVolume()
  if (snapped === 0) {
    awaitingGesture.value = false
    return
  }
  if (wantPlaying.value && hasDiscInJukebox.value && !isPlaying.value) {
    void attemptPlay()
  }
}

export function beginSeek(): void {
  isSeeking.value = true
}

export function updateSeekPreview(targetSec: number): void {
  const dur = duration.value
  if (dur <= 0) return
  currentTime.value = Math.max(0, Math.min(dur, targetSec))
}

export function commitSeek(targetSec: number): void {
  const dur = duration.value
  const clamped = dur > 0 ? Math.max(0, Math.min(dur, targetSec)) : 0
  currentTime.value = clamped
  isSeeking.value = false
  const el = ensureAudio()
  if (el && dur > 0) {
    try {
      el.currentTime = clamped
    } catch {
      // 忽略尚未加载可寻址范围的异常
    }
  }
}

export function toggleMute(): void {
  isMuted.value = !isMuted.value
  writeStorage(MUTE_KEY, isMuted.value ? '1' : '0')
  applyAudioVolume()
  if (!effectiveBgmMuted.value && wantPlaying.value && hasDiscInJukebox.value && !isPlaying.value) {
    void attemptPlay()
  } else if (effectiveBgmMuted.value) {
    awaitingGesture.value = false
  }
}

export function toggleChest(force?: boolean): void {
  chestOpen.value = typeof force === 'boolean' ? force : !chestOpen.value
}

export function togglePlay(): void {
  const el = ensureAudio()
  if (!el) return

  // 若唱片机空着，带飞入动画把上次/首张唱片重新装入并播放
  if (!hasDiscInJukebox.value) {
    const fallback = MC_TRACKS[trackIndex.value] || MC_TRACKS[0]
    void switchTrackAnimated(fallback.id)
    return
  }

  if (isPlaying.value) {
    wantPlaying.value = false
    awaitingGesture.value = false
    writeStorage(BGM_KEY, 'paused')
    el.pause()
    return
  }

  if (isMuted.value) {
    isMuted.value = false
    writeStorage(MUTE_KEY, '0')
  }
  if (volume.value <= 0) {
    volume.value = DEFAULT_VOLUME
    writeStorage(VOLUME_KEY, String(DEFAULT_VOLUME))
  }
  applyAudioVolume()
  wantPlaying.value = true
  writeStorage(BGM_KEY, 'playing')
  void attemptPlay()
}

function switchTrack(nextIndex: number, autoStart: boolean): void {
  const count = MC_TRACKS.length
  const normalized = ((nextIndex % count) + count) % count
  const prevId = hasDiscInJukebox.value ? MC_TRACKS[trackIndex.value]?.id ?? null : null
  const nextTrackObj = MC_TRACKS[normalized]

  trackIndex.value = normalized
  hasDiscInJukebox.value = true
  writeStorage(TRACK_KEY, String(normalized))
  syncChestForJukeboxChange(prevId, nextTrackObj.id)

  const el = ensureAudio()
  if (!el) return
  const shouldPlay = autoStart || isPlaying.value || wantPlaying.value
  currentTime.value = 0
  duration.value = 0
  el.src = nextTrackObj.src
  el.currentTime = 0
  applyAudioVolume()

  if (shouldPlay && !effectiveBgmMuted.value) {
    if (volume.value <= 0) {
      volume.value = DEFAULT_VOLUME
      writeStorage(VOLUME_KEY, String(DEFAULT_VOLUME))
      applyAudioVolume()
    }
    wantPlaying.value = true
    writeStorage(BGM_KEY, 'playing')
    void attemptPlay()
  }
}

export function prevTrack(): void {
  switchTrack(trackIndex.value - 1, true)
}

export function nextTrack(autoStart = true): void {
  switchTrack(trackIndex.value + 1, autoStart)
}

/**
 * 将箱子里的指定唱片放入唱片机播放（若唱片机中原有唱片，自动归还到箱子空位）
 */
export function insertTrackFromChest(trackId: string): void {
  const idx = MC_TRACKS.findIndex((t) => t.id === trackId)
  if (idx === -1) return

  if (isMuted.value) {
    isMuted.value = false
    writeStorage(MUTE_KEY, '0')
  }
  if (volume.value <= 0) {
    volume.value = DEFAULT_VOLUME
    writeStorage(VOLUME_KEY, String(DEFAULT_VOLUME))
  }
  switchTrack(idx, true)
}

/**
 * 将唱片机里的当前唱片拖出/弹回箱子指定格子并暂停播放。
 * 若目标格已有其他唱片，则自动交换（旧唱片进箱子该格，目标唱片进唱片机播放）。
 */
export function ejectDiscToChest(targetSlotIdx?: number): void {
  transferToken += 1
  cancelActiveFlightVisuals()
  if (!hasDiscInJukebox.value) return
  const activeTrack = MC_TRACKS[trackIndex.value]
  if (!activeTrack) return

  const slots = [...chestSlots.value]
  if (slots.length !== CHEST_SLOT_COUNT) {
    chestSlots.value = buildInitialChestSlots(null)
  } else if (typeof targetSlotIdx === 'number' && targetSlotIdx >= 0 && targetSlotIdx < slots.length) {
    const occupantId = slots[targetSlotIdx]
    if (occupantId && occupantId !== activeTrack.id) {
      // 目标格已有另一张唱片：直接把唱片机里的放进此格，并把该格的唱片装入唱片机播放
      slots[targetSlotIdx] = activeTrack.id
      chestSlots.value = slots
      const nextIdx = MC_TRACKS.findIndex((t) => t.id === occupantId)
      if (nextIdx !== -1) {
        trackIndex.value = nextIdx
        hasDiscInJukebox.value = true
        writeStorage(TRACK_KEY, String(nextIdx))
        const el = ensureAudio()
        if (el) {
          currentTime.value = 0
          duration.value = 0
          el.src = MC_TRACKS[nextIdx].src
          el.currentTime = 0
          applyAudioVolume()
          wantPlaying.value = true
          writeStorage(BGM_KEY, 'playing')
          if (!effectiveBgmMuted.value) void attemptPlay()
        }
      }
      return
    }
    slots[targetSlotIdx] = activeTrack.id
    chestSlots.value = slots
  } else {
    const dest = findHomeOrEmptySlot(slots, activeTrack.id)
    if (dest !== -1) {
      slots[dest] = activeTrack.id
      chestSlots.value = slots
    }
  }

  hasDiscInJukebox.value = false
  wantPlaying.value = false
  awaitingGesture.value = false
  currentTime.value = 0
  duration.value = 0
  writeStorage(BGM_KEY, 'paused')
  if (audioEl) {
    audioEl.pause()
  }
}

/**
 * 在箱子内拖拽交换两个格子的唱片位置
 */
export function moveChestSlot(fromIdx: number, toIdx: number): void {
  if (fromIdx === toIdx) return
  if (fromIdx < 0 || toIdx < 0 || fromIdx >= CHEST_SLOT_COUNT || toIdx >= CHEST_SLOT_COUNT) return
  const slots = [...chestSlots.value]
  const tmp = slots[fromIdx]
  slots[fromIdx] = slots[toIdx]
  slots[toIdx] = tmp
  chestSlots.value = slots
}

// ── 唱片平滑飞入 / 飞出过场动画协调器 ────────────────────────────────────
let transferToken = 0
let activeFlightRaf: number | null = null
let landPulseTimer: number | null = null

function cancelActiveFlightVisuals(): void {
  if (activeFlightRaf !== null && typeof window !== 'undefined') {
    window.cancelAnimationFrame(activeFlightRaf)
    activeFlightRaf = null
  }
  flyingDisc.value = null
  hiddenChestSlotIdx.value = null
  jukeboxDiscHidden.value = false
  chestPeekOpen.value = false
}

function getVisibleCenter(selector: string): { x: number; y: number } | null {
  if (typeof document === 'undefined') return null
  const nodes = document.querySelectorAll(selector)
  for (const node of Array.from(nodes)) {
    if (!(node instanceof HTMLElement)) continue
    const r = node.getBoundingClientRect()
    if (r.width > 0 && r.height > 0) {
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
    }
  }
  return null
}

function getJukeboxCenter(): { x: number; y: number } | null {
  return (
    getVisibleCenter('.mc-music-player.is-nav .mc-jukebox-deck') ||
    getVisibleCenter('.mc-music-player.is-screen .mc-jukebox-deck')
  )
}

function getChestEndpoint(slotIdx: number | null): { x: number; y: number } | null {
  if (chestOpen.value && slotIdx !== null && slotIdx >= 0) {
    const slotCenter = getVisibleCenter(`.mc-chest-dropdown .mc-gui-slot[data-slot-idx="${slotIdx}"]`)
    if (slotCenter) return slotCenter
  }
  return (
    getVisibleCenter('.mc-chest-btn.is-nav') ||
    getVisibleCenter('.mc-chest-btn.is-screen')
  )
}

function animateDiscArc(
  token: number,
  track: McTrack,
  phase: 'eject' | 'insert',
  from: { x: number; y: number },
  to: { x: number; y: number },
  durationMs: number,
): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof performance === 'undefined') {
      resolve(false)
      return
    }
    const startTs = performance.now()
    const dx = to.x - from.x
    const dy = to.y - from.y
    const dist = Math.hypot(dx, dy)
    // 优雅的抛物弧线控制点：略微向上抬起并向运动方向外偏，避免生硬直线
    const arcLift = Math.max(38, Math.min(96, dist * 0.24))
    const cx = (from.x + to.x) * 0.5 + (phase === 'eject' ? 20 : -20)
    const cy = Math.min(from.y, to.y) - arcLift
    const totalSpin = phase === 'eject' ? -220 : 280

    const step = (now: number) => {
      if (token !== transferToken) {
        resolve(false)
        return
      }
      const raw = Math.min(1, Math.max(0, (now - startTs) / durationMs))
      // 平滑缓动：起飞轻盈、落槽利落
      const t =
        phase === 'eject'
          ? raw < 0.5
            ? 4 * raw * raw * raw
            : 1 - Math.pow(-2 * raw + 2, 3) / 2
          : 1 - Math.pow(1 - raw, 3)
      const inv = 1 - t
      const x = inv * inv * from.x + 2 * inv * t * cx + t * t * to.x
      const y = inv * inv * from.y + 2 * inv * t * cy + t * t * to.y
      // 弧顶略放大营造“拿出/飞入”的立体景深感
      const scale = 0.88 + Math.sin(t * Math.PI) * 0.44
      const rotate = totalSpin * t
      const opacity = raw < 0.12 ? 0.5 + (raw / 0.12) * 0.5 : raw > 0.9 ? 1 - (raw - 0.9) * 2.5 : 1

      flyingDisc.value = {
        id: token * 10 + (phase === 'eject' ? 1 : 2),
        track,
        phase,
        x,
        y,
        scale,
        rotate,
        opacity: Math.max(0, Math.min(1, opacity)),
      }

      if (raw < 1) {
        activeFlightRaf = window.requestAnimationFrame(step)
      } else {
        activeFlightRaf = null
        resolve(true)
      }
    }

    activeFlightRaf = window.requestAnimationFrame(step)
  })
}

function triggerJukeboxLandFeedback(): void {
  if (typeof window === 'undefined') return
  jukeboxLandPulse.value = false
  if (landPulseTimer !== null) window.clearTimeout(landPulseTimer)
  window.requestAnimationFrame(() => {
    jukeboxLandPulse.value = true
    landPulseTimer = window.setTimeout(() => {
      jukeboxLandPulse.value = false
      landPulseTimer = null
    }, 300)
  })
  // 落盘瞬间给唱盘一个轻微顺时针起转冲量
  emitScrubImpulse(28, 420)
}

/**
 * 带完整飞行过场动画的切歌：
 * - 若唱片机当前已有唱片：先将旧唱片从唱片机平稳飞回箱子对应槽位，再把新唱片从箱子飞入唱片机播放；
 * - 若唱片机为空：直接将新唱片从箱子飞入唱片机并开始播放。
 */
export async function switchTrackAnimated(
  targetTrackId: string,
  sourceSlotIdx?: number,
): Promise<void> {
  const targetIdx = MC_TRACKS.findIndex((t) => t.id === targetTrackId)
  if (targetIdx === -1) return
  const targetTrack = MC_TRACKS[targetIdx]

  // 若点击的就是当前已在唱片机里的曲目，直接确保播放即可
  if (hasDiscInJukebox.value && MC_TRACKS[trackIndex.value]?.id === targetTrackId) {
    if (!isPlaying.value) togglePlay()
    return
  }

  const reduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const jukeboxPt = getJukeboxCenter()
  if (reduced || !jukeboxPt) {
    cancelActiveFlightVisuals()
    insertTrackFromChest(targetTrackId)
    return
  }

  transferToken += 1
  const token = transferToken
  cancelActiveFlightVisuals()

  const newSlotIdx =
    typeof sourceSlotIdx === 'number' && sourceSlotIdx >= 0
      ? sourceSlotIdx
      : chestSlots.value.indexOf(targetTrackId)

  const hadOld = hasDiscInJukebox.value && !!MC_TRACKS[trackIndex.value]
  const oldTrack = hadOld ? MC_TRACKS[trackIndex.value] : null
  const needChestPeek = !chestOpen.value

  if (needChestPeek) {
    chestPeekOpen.value = true
  }

  // ── 阶段 1：若唱片机已有唱片，先把现有唱片取出飞回箱子 ──
  if (oldTrack) {
    const ejectDestIdx = findHomeOrEmptySlot(chestSlots.value, oldTrack.id)
    const ejectPt = getChestEndpoint(ejectDestIdx >= 0 ? ejectDestIdx : null)

    // 先暂停旧曲并让唱盘呈现“唱片已取出”的空槽状态
    if (audioEl && !audioEl.paused) {
      audioEl.pause()
    }
    jukeboxDiscHidden.value = true

    if (ejectPt) {
      const ok = await animateDiscArc(token, oldTrack, 'eject', jukeboxPt, ejectPt, 270)
      if (!ok || token !== transferToken) return
    }

    // 旧唱片落入箱子对应槽位
    const nextSlots = [...chestSlots.value]
    if (nextSlots.length === CHEST_SLOT_COUNT && !nextSlots.includes(oldTrack.id)) {
      const dest = findHomeOrEmptySlot(nextSlots, oldTrack.id)
      if (dest !== -1) {
        nextSlots[dest] = oldTrack.id
        chestSlots.value = nextSlots
      }
    }
    hasDiscInJukebox.value = false
    flyingDisc.value = null

    // 极短停顿，让“取回 → 插入”两阶段节奏清晰利落
    await new Promise<void>((r) => window.setTimeout(r, 45))
    if (token !== transferToken) return
  }

  // ── 阶段 2：新唱片从箱子平滑飞入唱片机 ──
  const resolvedNewSlot = chestSlots.value.indexOf(targetTrackId)
  const effectiveSlotIdx = resolvedNewSlot !== -1 ? resolvedNewSlot : newSlotIdx
  const startPt = getChestEndpoint(effectiveSlotIdx >= 0 ? effectiveSlotIdx : null)
  const freshJukeboxPt = getJukeboxCenter() || jukeboxPt

  jukeboxDiscHidden.value = true
  if (effectiveSlotIdx >= 0) {
    hiddenChestSlotIdx.value = effectiveSlotIdx
  }

  if (startPt) {
    const ok = await animateDiscArc(token, targetTrack, 'insert', startPt, freshJukeboxPt, 300)
    if (!ok || token !== transferToken) return
  }

  // 落盘完成：清理过场状态并正式装入播放
  flyingDisc.value = null
  hiddenChestSlotIdx.value = null
  jukeboxDiscHidden.value = false
  chestPeekOpen.value = false
  insertTrackFromChest(targetTrackId)
  triggerJukeboxLandFeedback()
}

export function prevTrackAnimated(): void {
  const count = MC_TRACKS.length
  const nextIdx = ((trackIndex.value - 1) % count + count) % count
  void switchTrackAnimated(MC_TRACKS[nextIdx].id)
}

export function nextTrackAnimated(): void {
  const count = MC_TRACKS.length
  const nextIdx = (trackIndex.value + 1) % count
  void switchTrackAnimated(MC_TRACKS[nextIdx].id)
}
