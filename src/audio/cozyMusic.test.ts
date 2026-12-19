import { describe, expect, it, vi } from 'vitest'
import { AUDIO_STORAGE_KEY, createAudioController, type AudioStorageLike } from './cozyMusic'

function createMemoryStorage(): AudioStorageLike {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value)
    },
  }
}

describe('cozyMusic audio controller', () => {
  it('initializes with cozy default volume and unmuted state safely without AudioContext', () => {
    const storage = createMemoryStorage()
    const controller = createAudioController({ storage })

    expect(controller.getState()).toEqual({ muted: false, volume: 0.35, isPlaying: false })
    // unlock() must not throw in jsdom where AudioContext is absent
    expect(() => controller.unlock()).not.toThrow()
    controller.dispose()
  })

  it('clamps volume to [0, 1], auto-mutes at 0, and auto-unmutes when raised above 0', () => {
    const storage = createMemoryStorage()
    const controller = createAudioController({ storage })
    const listener = vi.fn()
    const unsubscribe = controller.subscribe(listener)

    controller.setVolume(2.5)
    expect(controller.getState().volume).toBe(1)

    controller.setVolume(-0.4)
    expect(controller.getState().volume).toBe(0)
    expect(controller.getState().muted).toBe(true)

    controller.setVolume(0.5)
    expect(controller.getState().volume).toBe(0.5)
    expect(controller.getState().muted).toBe(false)
    expect(listener).toHaveBeenCalled()

    unsubscribe()
    controller.dispose()
  })

  it('persists mute and volume preferences in storage and restores them on reload', () => {
    const storage = createMemoryStorage()
    const first = createAudioController({ storage })
    first.setVolume(0.62)
    first.toggleMute()
    expect(first.getState().muted).toBe(true)
    expect(storage.getItem(AUDIO_STORAGE_KEY)).toBeTruthy()
    first.dispose()

    const reloaded = createAudioController({ storage })
    expect(reloaded.getState()).toEqual({ muted: true, volume: 0.62, isPlaying: false })

    // Unmuting restores playback cleanly
    reloaded.toggleMute()
    expect(reloaded.getState().muted).toBe(false)
    reloaded.dispose()
  })
})
