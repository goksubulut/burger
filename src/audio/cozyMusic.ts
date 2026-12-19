export const AUDIO_STORAGE_KEY = 'test-kitchen.audio.v1'

export interface AudioState {
  muted: boolean
  /** Normalized volume between 0 and 1. */
  volume: number
  isPlaying: boolean
}

export interface AudioStorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

export interface AudioController {
  getState(): AudioState
  subscribe(listener: () => void): () => void
  unlock(): void
  setVolume(volume: number): void
  setMuted(muted: boolean): void
  toggleMute(): void
  dispose(): void
}

export interface AudioControllerOptions {
  storage?: AudioStorageLike | null
  initialVolume?: number
  initialMuted?: boolean
}

interface StoredAudioPrefs {
  muted?: unknown
  volume?: unknown
}

const DEFAULT_VOLUME = 0.35
const TEMPO_BPM = 84
const BEAT_SEC = 60 / TEMPO_BPM
const BAR_SEC = BEAT_SEC * 4
const LOOKAHEAD_SEC = 0.25
const SCHEDULER_MS = 100

/**
 * 8-bar cozy cafe jazz-lofi chord progression in F major:
 * Fmaj7 -> Dm9 -> Bbmaj7 -> Gm7 -> Fmaj7 -> Dm9 -> Bbmaj7 -> C9sus4/C7
 */
const CHORD_LOOP: readonly {
  bass: number
  notes: readonly number[]
  melody: readonly { beat: number; freq: number; dur: number }[]
}[] = [
  {
    bass: 87.31, // F2
    notes: [261.63, 329.63, 392.0, 440.0], // C4 E4 G4 A4
    melody: [
      { beat: 0, freq: 523.25, dur: 1.4 },
      { beat: 2.5, freq: 659.25, dur: 1.2 },
    ],
  },
  {
    bass: 73.42, // D2
    notes: [220.0, 261.63, 329.63, 392.0], // A3 C4 E4 G4
    melody: [
      { beat: 0.5, freq: 587.33, dur: 1.2 },
      { beat: 3, freq: 523.25, dur: 0.9 },
    ],
  },
  {
    bass: 116.54, // Bb2
    notes: [233.08, 293.66, 349.23, 440.0], // Bb3 D4 F4 A4
    melody: [
      { beat: 0, freq: 440.0, dur: 1.5 },
      { beat: 2, freq: 523.25, dur: 1.0 },
      { beat: 3.5, freq: 587.33, dur: 0.8 },
    ],
  },
  {
    bass: 98.0, // G2
    notes: [233.08, 293.66, 349.23, 392.0], // Bb3 D4 F4 G4
    melody: [
      { beat: 0.5, freq: 466.16, dur: 1.4 },
      { beat: 2.5, freq: 392.0, dur: 1.3 },
    ],
  },
  {
    bass: 87.31, // F2
    notes: [220.0, 261.63, 329.63, 440.0], // A3 C4 E4 A4
    melody: [
      { beat: 0, freq: 659.25, dur: 1.3 },
      { beat: 2, freq: 587.33, dur: 0.9 },
      { beat: 3, freq: 523.25, dur: 1.1 },
    ],
  },
  {
    bass: 73.42, // D2
    notes: [220.0, 261.63, 329.63, 349.23], // A3 C4 E4 F4
    melody: [
      { beat: 0.5, freq: 440.0, dur: 1.5 },
      { beat: 2.5, freq: 523.25, dur: 1.2 },
    ],
  },
  {
    bass: 116.54, // Bb2
    notes: [233.08, 293.66, 349.23, 440.0], // Bb3 D4 F4 A4
    melody: [
      { beat: 0, freq: 587.33, dur: 1.4 },
      { beat: 2.5, freq: 659.25, dur: 1.1 },
    ],
  },
  {
    bass: 130.81, // C3
    notes: [233.08, 293.66, 329.63, 392.0], // Bb3 D4 E4 G4 (C9)
    melody: [
      { beat: 0, freq: 587.33, dur: 1.2 },
      { beat: 2, freq: 523.25, dur: 1.8 },
    ],
  },
]

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_VOLUME
  return Math.max(0, Math.min(1, value))
}

function getDefaultStorage(): AudioStorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage
    }
  } catch {
    // Ignore storage access errors (private browsing / sandboxed iframes).
  }
  return null
}

function loadPrefs(
  storage: AudioStorageLike | null,
  fallbackVolume: number,
  fallbackMuted: boolean,
): { volume: number; muted: boolean } {
  if (!storage) return { volume: fallbackVolume, muted: fallbackMuted }
  try {
    const raw = storage.getItem(AUDIO_STORAGE_KEY)
    if (!raw) return { volume: fallbackVolume, muted: fallbackMuted }
    const parsed = JSON.parse(raw) as StoredAudioPrefs
    return {
      volume: typeof parsed.volume === 'number' ? clampVolume(parsed.volume) : fallbackVolume,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : fallbackMuted,
    }
  } catch {
    return { volume: fallbackVolume, muted: fallbackMuted }
  }
}

function savePrefs(storage: AudioStorageLike | null, prefs: { volume: number; muted: boolean }): void {
  if (!storage) return
  try {
    storage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(prefs))
  } catch {
    // Ignore quota or sandbox errors.
  }
}

function getAudioContextConstructor(): (new () => AudioContext) | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    AudioContext?: new () => AudioContext
    webkitAudioContext?: new () => AudioContext
  }
  return w.AudioContext ?? w.webkitAudioContext ?? null
}

/**
 * Creates a procedural, copyright-free cozy kitchen soundtrack controller using Web Audio API.
 * Safe no-op in headless/jsdom environments where AudioContext is unavailable.
 */
export function createAudioController(options: AudioControllerOptions = {}): AudioController {
  const storage = options.storage === undefined ? getDefaultStorage() : options.storage
  const initial = loadPrefs(
    storage,
    clampVolume(options.initialVolume ?? DEFAULT_VOLUME),
    options.initialMuted ?? false,
  )

  let state: AudioState = {
    muted: initial.muted,
    volume: initial.volume,
    isPlaying: false,
  }

  let ctx: AudioContext | null = null
  let masterGain: GainNode | null = null
  let filterNode: BiquadFilterNode | null = null
  let schedulerId: number | null = null
  let nextBarTime = 0
  let barIndex = 0
  let disposed = false
  const listeners = new Set<() => void>()

  const notify = () => {
    listeners.forEach((listener) => listener())
  }

  const updateState = (partial: Partial<AudioState>) => {
    const next: AudioState = {
      muted: partial.muted ?? state.muted,
      volume: partial.volume ?? state.volume,
      isPlaying: partial.isPlaying ?? state.isPlaying,
    }
    if (
      next.muted === state.muted &&
      next.volume === state.volume &&
      next.isPlaying === state.isPlaying
    ) {
      return
    }
    state = next
    notify()
  }

  const applyGain = () => {
    if (!ctx || !masterGain) return
    const target = state.muted ? 0 : state.volume * 0.42
    try {
      masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08)
    } catch {
      masterGain.gain.value = target
    }
  }

  const scheduleFeltTone = (
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
    wave: OscillatorType,
  ) => {
    if (!ctx || !filterNode) return
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = wave
    osc.frequency.setValueAtTime(freq, startTime)

    env.gain.setValueAtTime(0.0001, startTime)
    env.gain.linearRampToValueAtTime(peakGain, startTime + 0.045)
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    osc.connect(env)
    env.connect(filterNode)
    osc.start(startTime)
    osc.stop(startTime + duration + 0.05)
  }

  const scheduleBar = (index: number, barStart: number) => {
    const bar = CHORD_LOOP[index % CHORD_LOOP.length]

    // Warm upright bass pulse on beats 1 and 3
    scheduleFeltTone(bar.bass, barStart, BEAT_SEC * 1.9, 0.16, 'sine')
    scheduleFeltTone(bar.bass * 1.5, barStart + BEAT_SEC * 2, BEAT_SEC * 1.5, 0.08, 'sine')

    // Soft strummed electric piano chord
    bar.notes.forEach((freq, noteIdx) => {
      const strumOffset = noteIdx * 0.032
      scheduleFeltTone(freq, barStart + strumOffset, BAR_SEC * 0.94, 0.075, 'sine')
      scheduleFeltTone(freq * 2, barStart + strumOffset, BAR_SEC * 0.48, 0.018, 'triangle')
    })

    // Gentle music-box / marimba pentatonic sparkle
    bar.melody.forEach((note) => {
      scheduleFeltTone(note.freq, barStart + note.beat * BEAT_SEC, note.dur * BEAT_SEC, 0.045, 'sine')
    })
  }

  const stopScheduler = () => {
    if (schedulerId !== null && typeof window !== 'undefined') {
      window.clearInterval(schedulerId)
      schedulerId = null
    }
  }

  const ensureContextAndPlay = () => {
    if (disposed || state.muted || state.volume <= 0) return
    const AudioCtor = getAudioContextConstructor()
    if (!AudioCtor) return

    if (!ctx) {
      try {
        ctx = new AudioCtor()
        filterNode = ctx.createBiquadFilter()
        filterNode.type = 'lowpass'
        filterNode.frequency.value = 1150
        filterNode.Q.value = 0.7

        masterGain = ctx.createGain()
        masterGain.gain.value = 0
        filterNode.connect(masterGain)
        masterGain.connect(ctx.destination)
      } catch {
        ctx = null
        filterNode = null
        masterGain = null
        return
      }
    }

    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {
        // Autoplay policy blocked resume until next explicit gesture.
      })
    }

    applyGain()

    if (schedulerId === null && typeof window !== 'undefined') {
      nextBarTime = ctx.currentTime + 0.06
      schedulerId = window.setInterval(() => {
        if (!ctx || disposed || state.muted || state.volume <= 0) return
        while (nextBarTime < ctx.currentTime + LOOKAHEAD_SEC) {
          scheduleBar(barIndex, nextBarTime)
          barIndex = (barIndex + 1) % CHORD_LOOP.length
          nextBarTime += BAR_SEC
        }
      }, SCHEDULER_MS)
    }

    updateState({ isPlaying: true })
  }

  return {
    getState: () => state,

    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    unlock() {
      if (disposed) return
      ensureContextAndPlay()
    },

    setVolume(volume: number) {
      const clamped = clampVolume(volume)
      const nextMuted = clamped === 0 ? true : state.muted && clamped > 0 ? false : state.muted
      updateState({ volume: clamped, muted: nextMuted })
      savePrefs(storage, { volume: state.volume, muted: state.muted })
      if (state.muted) {
        applyGain()
        stopScheduler()
        updateState({ isPlaying: false })
      } else if (ctx) {
        ensureContextAndPlay()
      }
    },

    setMuted(muted: boolean) {
      updateState({ muted })
      savePrefs(storage, { volume: state.volume, muted: state.muted })
      applyGain()
      if (muted) {
        stopScheduler()
        updateState({ isPlaying: false })
      } else if (state.volume > 0 && ctx) {
        ensureContextAndPlay()
      }
    },

    toggleMute() {
      const nextMuted = !state.muted
      updateState({ muted: nextMuted, volume: !nextMuted && state.volume === 0 ? DEFAULT_VOLUME : state.volume })
      savePrefs(storage, { volume: state.volume, muted: state.muted })
      applyGain()
      if (nextMuted) {
        stopScheduler()
        updateState({ isPlaying: false })
      } else {
        ensureContextAndPlay()
      }
    },

    dispose() {
      disposed = true
      stopScheduler()
      if (ctx) {
        void ctx.close().catch(() => {
          // Ignore close failures during teardown.
        })
        ctx = null
        filterNode = null
        masterGain = null
      }
      updateState({ isPlaying: false })
    },
  }
}

export const audioController = createAudioController()
