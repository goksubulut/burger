import { describe, expect, it, vi } from 'vitest'
import {
  createFreshSession,
  createSessionStore,
  generateAnonymousId,
  hasResumableProgress,
  isValidSessionData,
  loadSession,
  recordStageDuration,
  saveSession,
  STORAGE_KEY,
  type StorageLike,
} from './index'

function createMemoryStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
  }
}

describe('sessionStore', () => {
  it('creates a fresh session with an anonymous id and expected defaults', () => {
    const id = generateAnonymousId()
    expect(id).toMatch(/^tk-[a-z0-9]{8}$/i)

    const session = createFreshSession(() => '2026-12-12T10:00:00.000Z')
    expect(session.version).toBe(1)
    expect(session.sessionId).toMatch(/^tk-[a-z0-9]{8}$/i)
    expect(session.createdAt).toBe('2026-12-12T10:00:00.000Z')
    expect(session.updatedAt).toBe('2026-12-12T10:00:00.000Z')
    expect(session.currentStage).toBe('menu')
    expect(session.resumeStage).toBe('menu')
    expect(session.hasVisitedHowToPlay).toBe(false)
    expect(session.hasVisitedDossier).toBe(false)
    expect(session.preTest).toEqual({ answers: {} })
    expect(session.postTest).toEqual({ answers: {} })
    expect(session.game).toEqual({
      actions: [],
      completedOrders: [],
      hintsUsed: 0,
      currentOrderNumber: 0,
      totalOrders: 0,
      lastPhase: 'classify',
      score: 0,
      maxScore: 0,
    })
    expect(session.stageTimingsMs).toEqual({})
    expect(isValidSessionData(session)).toBe(true)
  })

  it('round-trips valid session data through saveSession and loadSession', () => {
    const storage = createMemoryStorage()
    const session = createFreshSession(() => '2026-12-12T10:00:00.000Z')
    session.preTest.answers.q1 = 'b'
    session.resumeStage = 'pre-test'

    expect(saveSession(session, storage)).toBe(true)
    expect(storage.data.has(STORAGE_KEY)).toBe(true)
    expect(loadSession(storage)).toEqual(session)
  })

  it('returns null safely for corrupted JSON, wrong version, invalid stage, or bad timings', () => {
    const storage = createMemoryStorage()

    storage.setItem(STORAGE_KEY, '{not valid json')
    expect(loadSession(storage)).toBeNull()

    const wrongVersion = { ...createFreshSession(), version: 99 }
    storage.setItem(STORAGE_KEY, JSON.stringify(wrongVersion))
    expect(loadSession(storage)).toBeNull()

    const invalidStage = { ...createFreshSession(), currentStage: 'unknown-stage' }
    storage.setItem(STORAGE_KEY, JSON.stringify(invalidStage))
    expect(loadSession(storage)).toBeNull()

    const negativeTiming = { ...createFreshSession(), stageTimingsMs: { menu: -10 } }
    storage.setItem(STORAGE_KEY, JSON.stringify(negativeTiming))
    expect(loadSession(storage)).toBeNull()

    const unknownTimingKey = { ...createFreshSession(), stageTimingsMs: { bogus: 100 } }
    storage.setItem(STORAGE_KEY, JSON.stringify(unknownTimingKey))
    expect(loadSession(storage)).toBeNull()

    const invalidAction = createFreshSession()
    ;(invalidAction.game.actions as unknown[]).push({ type: 'unknown', at: '2026-12-12T10:00:00Z' })
    storage.setItem(STORAGE_KEY, JSON.stringify(invalidAction))
    expect(loadSession(storage)).toBeNull()
  })

  it('handles storage exceptions (QuotaExceededError / SecurityError) without throwing', () => {
    const throwingStorage: StorageLike = {
      getItem: () => {
        throw new Error('SecurityError')
      },
      setItem: () => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError')
      },
      removeItem: () => {
        throw new Error('SecurityError')
      },
    }

    const session = createFreshSession()
    expect(loadSession(throwingStorage)).toBeNull()
    expect(saveSession(session, throwingStorage)).toBe(false)

    const store = createSessionStore({ storage: throwingStorage })
    const updated = store.update((s) => ({ ...s, hasVisitedHowToPlay: true }))
    expect(updated.hasVisitedHowToPlay).toBe(true)
    expect(() => store.reset()).not.toThrow()
  })

  it('accurately detects resumable progress across stages', () => {
    expect(hasResumableProgress(null)).toBe(false)

    const fresh = createFreshSession()
    expect(hasResumableProgress(fresh)).toBe(false)

    expect(hasResumableProgress({ ...fresh, resumeStage: 'game' })).toBe(true)
    expect(hasResumableProgress({ ...fresh, preTest: { answers: { q1: 'a' } } })).toBe(true)
    expect(
      hasResumableProgress({ ...fresh, preTest: { answers: {}, completedAt: '2026-12-12T10:05:00Z' } }),
    ).toBe(true)
    expect(
      hasResumableProgress({
        ...fresh,
        game: {
          ...fresh.game,
          actions: [{ type: 'requestHint', at: '2026-12-12T10:05:00Z' }],
        },
      }),
    ).toBe(true)
    expect(hasResumableProgress({ ...fresh, postTest: { answers: { q2: 'c' } } })).toBe(true)
    expect(hasResumableProgress({ ...fresh, resumeStage: 'results' })).toBe(true)
  })

  it('accumulates positive stage durations and ignores invalid or non-positive durations', () => {
    const base = createFreshSession(() => '2026-12-12T10:00:00.000Z')
    expect(recordStageDuration(base, 'game', 0)).toBe(base)
    expect(recordStageDuration(base, 'game', -100)).toBe(base)
    expect(recordStageDuration(base, 'game', Number.NaN)).toBe(base)
    expect(recordStageDuration(base, 'game', Number.POSITIVE_INFINITY)).toBe(base)

    const first = recordStageDuration(base, 'game', 1234.6, () => '2026-12-12T10:01:00.000Z')
    expect(first.stageTimingsMs.game).toBe(1235)
    expect(first.updatedAt).toBe('2026-12-12T10:01:00.000Z')

    const second = recordStageDuration(first, 'game', 500, () => '2026-12-12T10:02:00.000Z')
    expect(second.stageTimingsMs.game).toBe(1735)
    expect(second.updatedAt).toBe('2026-12-12T10:02:00.000Z')
  })

  it('maintains stable snapshots between updates, notifies subscribers, and clears on reset', () => {
    const storage = createMemoryStorage()
    let tick = 0
    const now = () => `2026-12-12T10:00:0${tick++}.000Z`

    const store = createSessionStore({ storage, now })
    const initial = store.getSession()
    expect(store.getSession()).toBe(initial)
    expect(storage.data.has(STORAGE_KEY)).toBe(false)
    expect(store.hasSavedProgress()).toBe(false)

    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)

    // No-op update should keep reference and not notify or persist
    store.update((s) => s)
    expect(store.getSession()).toBe(initial)
    expect(listener).not.toHaveBeenCalled()

    store.update((s) => ({
      ...s,
      resumeStage: 'pre-test',
      preTest: { ...s.preTest, answers: { q1: 'a' } },
    }))
    expect(listener).toHaveBeenCalledTimes(1)
    expect(store.getSession()).not.toBe(initial)
    expect(store.hasSavedProgress()).toBe(true)
    expect(loadSession(storage)?.preTest.answers.q1).toBe('a')

    store.recordDuration('pre-test', 2500)
    expect(listener).toHaveBeenCalledTimes(2)
    expect(store.getSession().stageTimingsMs['pre-test']).toBe(2500)

    // Reloading a new store picks up persisted session
    const reloaded = createSessionStore({ storage, now })
    expect(reloaded.getSession().preTest.answers.q1).toBe('a')
    expect(reloaded.hasSavedProgress()).toBe(true)

    unsubscribe()
    store.reset()
    expect(listener).toHaveBeenCalledTimes(2)
    expect(storage.data.has(STORAGE_KEY)).toBe(false)
    expect(store.hasSavedProgress()).toBe(false)
    expect(store.getSession().preTest.answers).toEqual({})
  })
})
