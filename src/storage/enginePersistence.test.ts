import { describe, expect, it, vi } from 'vitest'
import { createMockEngine } from '../ui/mocks/mockEngine'
import {
  createPersistedEngine,
  createSessionStore,
  replayEngineActions,
  STORAGE_KEY,
  type StorageLike,
} from './index'

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value)
    },
    removeItem: (key) => {
      map.delete(key)
    },
  }
}

function playCurrentOrderToFeedback(engine: ReturnType<typeof createPersistedEngine>) {
  const { evidence, missingInfoOptions } = engine.getState().order
  evidence.forEach((card, index) => {
    if (index === 1) {
      engine.classify(card.id, 'grill')
      engine.selectMissingInfo(card.id, missingInfoOptions[1].id)
    } else if (index === 2) {
      engine.classify(card.id, 'trash')
    } else {
      engine.classify(card.id, 'burger')
    }
  })
  engine.confirmClassification()
  engine.submitRating('partially-achieved')
  const objection = engine.getState().objection!
  engine.submitDefense({
    evidenceId: objection.evidenceOptions[0].id,
    justificationId: objection.justifications[0].id,
  })
}

describe('enginePersistence', () => {
  it('records all valid commands, ignores invalid ones, and logs OrderResultSummary on feedback', () => {
    const storage = createMemoryStorage()
    const store = createSessionStore({ storage, now: () => '2026-12-12T12:00:00.000Z' })
    const engine = createPersistedEngine(createMockEngine(), store, {
      now: () => '2026-12-12T12:01:00.000Z',
    })

    const listener = vi.fn()
    const unsubscribe = engine.subscribe(listener)

    const order1 = engine.getState().order
    // Invalid commands should be ignored and never persisted
    engine.classify('non-existent-id', 'burger')
    engine.confirmClassification()
    engine.submitRating('fully-achieved')
    expect(store.getSession().game.actions).toHaveLength(0)

    // Exercise classify, unclassify, requestHint, grill+missingInfo, confirm, rate, defend, nextOrder
    engine.classify(order1.evidence[0].id, 'trash')
    engine.unclassify(order1.evidence[0].id)
    engine.requestHint()
    playCurrentOrderToFeedback(engine)

    const sessionAtFeedback = store.getSession()
    expect(sessionAtFeedback.resumeStage).toBe('game')
    expect(sessionAtFeedback.game.lastPhase).toBe('feedback')
    expect(sessionAtFeedback.game.hintsUsed).toBe(1)
    expect(sessionAtFeedback.game.completedOrders).toHaveLength(1)
    expect(sessionAtFeedback.game.completedOrders[0].orderId).toBe(order1.orderId)
    expect(sessionAtFeedback.game.completedOrders[0].unit).toBe('K1')
    expect(sessionAtFeedback.game.completedOrders[0].evidenceDecisions).toHaveLength(
      order1.evidence.length,
    )
    expect(sessionAtFeedback.game.score).toBe(engine.getState().score)
    expect(sessionAtFeedback.game.maxScore).toBe(order1.evidence.length + 2)

    const actionTypes = sessionAtFeedback.game.actions.map((a) => a.type)
    expect(actionTypes).toContain('classify')
    expect(actionTypes).toContain('unclassify')
    expect(actionTypes).toContain('selectMissingInfo')
    expect(actionTypes).toContain('requestHint')
    expect(actionTypes).toContain('confirmClassification')
    expect(actionTypes).toContain('submitRating')
    expect(actionTypes).toContain('submitDefense')

    engine.nextOrder()
    expect(store.getSession().game.currentOrderNumber).toBe(2)
    expect(store.getSession().game.actions.at(-1)?.type).toBe('nextOrder')
    expect(listener).toHaveBeenCalled()
    unsubscribe()
  })

  it('restores exact game state mid-order across a reload', () => {
    const storage = createMemoryStorage()
    const store1 = createSessionStore({ storage })
    const engine1 = createPersistedEngine(createMockEngine(), store1)

    // Complete Order 1 and move to Order 2
    engine1.requestHint()
    playCurrentOrderToFeedback(engine1)
    engine1.nextOrder()

    // Make partial progress on Order 2
    const order2 = engine1.getState().order
    engine1.classify(order2.evidence[0].id, 'burger')
    engine1.classify(order2.evidence[1].id, 'grill')
    engine1.selectMissingInfo(order2.evidence[1].id, order2.missingInfoOptions[2].id)

    const snapshotBeforeReload = engine1.getState()

    // Simulate page reload with a brand-new SessionStore and MockEngine
    const store2 = createSessionStore({ storage })
    const engine2 = createPersistedEngine(createMockEngine(), store2)
    const restored = engine2.getState()

    expect(restored.order.number).toBe(2)
    expect(restored.phase).toBe('classify')
    expect(restored.decision).toEqual(snapshotBeforeReload.decision)
    expect(restored.hints.remaining).toBe(snapshotBeforeReload.hints.remaining)
    expect(restored.score).toBe(snapshotBeforeReload.score)
  })

  it('plays all 6 orders to completion and records K1/K2/K3 summaries', () => {
    const storage = createMemoryStorage()
    const store = createSessionStore({ storage })
    const engine = createPersistedEngine(createMockEngine(), store, {
      now: () => '2026-12-12T12:30:00.000Z',
    })

    const total = engine.getState().order.total
    expect(total).toBe(6)

    for (let i = 0; i < total; i += 1) {
      playCurrentOrderToFeedback(engine)
      engine.nextOrder()
    }

    const finalState = engine.getState()
    expect(finalState.phase).toBe('completed')

    const session = store.getSession()
    expect(session.game.lastPhase).toBe('completed')
    expect(session.game.completedOrders).toHaveLength(6)
    expect(session.game.completedOrders.map((o) => o.unit)).toEqual([
      'K1',
      'K1',
      'K2',
      'K2',
      'K3',
      'K3',
    ])
    expect(session.game.completedAt).toBe('2026-12-12T12:30:00.000Z')
    expect(session.game.score).toBe(finalState.score)
  })

  it('stops replay cleanly when encountering stale or corrupt saved actions', () => {
    const storage = createMemoryStorage()
    const base = createMockEngine()
    const validId = base.getState().order.evidence[0].id

    const result = replayEngineActions(base, [
      { type: 'classify', evidenceId: validId, classification: 'burger', at: '2026-12-12T12:00:00Z' },
      { type: 'classify', evidenceId: 'stale-missing-id', classification: 'trash', at: '2026-12-12T12:00:01Z' },
      { type: 'confirmClassification', at: '2026-12-12T12:00:02Z' },
    ])

    expect(result.applied).toBe(1)
    expect(result.skipped).toBe(2)
    expect(base.getState().decision.classifications).toEqual({ [validId]: 'burger' })

    // Also verify createPersistedEngine reconciles away corrupt tail actions on init
    const store = createSessionStore({ storage })
    store.update((s) => ({
      ...s,
      game: {
        ...s.game,
        actions: [
          { type: 'classify', evidenceId: validId, classification: 'burger', at: '2026-12-12T12:00:00Z' },
          { type: 'classify', evidenceId: 'stale-missing-id', classification: 'trash', at: '2026-12-12T12:00:01Z' },
        ],
      },
    }))
    const reloadedStore = createSessionStore({ storage })
    const recoveredEngine = createPersistedEngine(createMockEngine(), reloadedStore)
    expect(recoveredEngine.getState().decision.classifications).toEqual({ [validId]: 'burger' })
    expect(reloadedStore.getSession().game.actions).toHaveLength(1)
    expect(storage.getItem(STORAGE_KEY)).toBeTruthy()
  })
})
