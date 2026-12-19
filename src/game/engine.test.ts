import { describe, expect, it, vi } from 'vitest'
import type { OrderContent } from '../types/game'
import { mockOrders } from '../ui/mocks/mockOrders'
import { createGameEngine } from './engine'
import { OrderValidationError } from './validation'

function solveOrderPerfectly(
  engine: ReturnType<typeof createGameEngine>,
  orderContent: OrderContent,
) {
  for (const ev of orderContent.evidence) {
    engine.classify(ev.id, ev.expert.classification)
    if (ev.expert.classification === 'grill' && ev.expert.missingInfoId) {
      engine.selectMissingInfo(ev.id, ev.expert.missingInfoId)
    }
  }
  engine.confirmClassification()
  engine.submitRating(orderContent.rating.expert)
  engine.submitDefense({
    evidenceId: orderContent.objection.expert.evidenceId,
    justificationId: orderContent.objection.expert.justificationId,
  })
}

function solveOrderIncorrectly(
  engine: ReturnType<typeof createGameEngine>,
  orderContent: OrderContent,
) {
  for (const ev of orderContent.evidence) {
    const wrongClass = ev.expert.classification === 'burger' ? 'trash' : 'burger'
    engine.classify(ev.id, wrongClass)
  }
  engine.confirmClassification()

  const wrongRating =
    orderContent.rating.expert === 'not-achieved' ? 'fully-achieved' : 'not-achieved'
  engine.submitRating(wrongRating)

  const wrongEvidenceId =
    orderContent.objection.evidenceOptionIds.find(
      (id) => id !== orderContent.objection.expert.evidenceId,
    ) ?? orderContent.objection.evidenceOptionIds[0]
  const wrongJustificationId =
    orderContent.objection.justifications.find(
      (j) => j.id !== orderContent.objection.expert.justificationId,
    )?.id ?? orderContent.objection.justifications[0].id

  engine.submitDefense({
    evidenceId: wrongEvidenceId,
    justificationId: wrongJustificationId,
  })
}

describe('createGameEngine', () => {
  it('initializes safely without leaking expert fields and maintains stable state references', () => {
    const engine = createGameEngine(mockOrders, { seed: 'stable-seed' })
    const s1 = engine.getState()
    const s2 = engine.getState()

    expect(s1).toBe(s2)
    expect(s1.phase).toBe('classify')
    expect(s1.order.number).toBe(1)
    expect(s1.order.total).toBe(6)
    expect(s1.score).toBe(0)
    expect(s1.hints).toEqual({ remaining: 3, total: 3, current: undefined })
    expect(s1.progress).toEqual({ completedOrders: 0, totalOrders: 6 })
    expect(s1.feedback).toBeUndefined()
    expect(s1.objection).toBeUndefined()
    expect(JSON.stringify(s1.order)).not.toContain('expert')
  })

  it('rejects invalid orders on creation', () => {
    expect(() => createGameEngine([])).toThrow(OrderValidationError)
  })

  it('shuffles evidence, missingInfoOptions, and objection justifications deterministically by seed', () => {
    const engineA = createGameEngine(mockOrders, { seed: 2026 })
    const engineB = createGameEngine(mockOrders, { seed: 2026 })
    const engineC = createGameEngine(mockOrders, { seed: 9999 })

    const orderA = engineA.getState().order
    const orderB = engineB.getState().order
    const orderC = engineC.getState().order

    expect(orderA.evidence.map((e) => e.id)).toEqual(orderB.evidence.map((e) => e.id))
    expect(orderA.missingInfoOptions.map((m) => m.id)).toEqual(
      orderB.missingInfoOptions.map((m) => m.id),
    )

    const diffEvidenceOrder = mockOrders.some((_, idx) => {
      const eA = createGameEngine([mockOrders[idx]], { seed: 2026 }).getState().order.evidence
      const eC = createGameEngine([mockOrders[idx]], { seed: 9999 }).getState().order.evidence
      return eA.map((e) => e.id).join(',') !== eC.map((e) => e.id).join(',')
    })
    expect(diffEvidenceOrder).toBe(true)
    expect(orderC.evidence.length).toBe(mockOrders[0].evidence.length)
  })

  it('enforces strict step gating across classify, rate, defend, feedback, and completed', () => {
    const listener = vi.fn()
    const engine = createGameEngine(mockOrders, { seed: 'gating' })
    const unsubscribe = engine.subscribe(listener)

    // Cannot confirm classification, submit rating, submit defense, or advance before ready
    engine.confirmClassification()
    engine.submitRating('partially-achieved')
    engine.submitDefense({ evidenceId: 'E11', justificationId: 'j-1' })
    engine.nextOrder()
    expect(engine.getState().phase).toBe('classify')
    expect(listener).not.toHaveBeenCalled()

    // Unknown evidence or invalid missing-info option is ignored
    engine.classify('unknown-card', 'burger')
    engine.selectMissingInfo('E11', 'mi-1')
    expect(listener).not.toHaveBeenCalled()

    // Classify all cards except leave grill card without missingInfo
    const order1 = mockOrders[0]
    order1.evidence.forEach((ev) => {
      engine.classify(ev.id, ev.expert.classification)
    })
    expect(engine.getState().canConfirmClassification).toBe(false)
    engine.confirmClassification()
    expect(engine.getState().phase).toBe('classify')

    // Moving card off grill clears its missingInfo; unclassifying removes both
    const grillEv = order1.evidence.find((e) => e.expert.classification === 'grill')!
    engine.selectMissingInfo(grillEv.id, 'mi-2')
    expect(engine.getState().canConfirmClassification).toBe(true)
    engine.classify(grillEv.id, 'burger')
    expect(engine.getState().decision.missingInfo[grillEv.id]).toBeUndefined()
    engine.unclassify(grillEv.id)
    expect(engine.getState().canConfirmClassification).toBe(false)

    // Restore grill + missing info and confirm -> rate
    engine.classify(grillEv.id, 'grill')
    engine.selectMissingInfo(grillEv.id, 'mi-2')
    engine.confirmClassification()
    expect(engine.getState().phase).toBe('rate')

    // Classification commands are ignored outside classify phase
    const callsBeforeRateGuard = listener.mock.calls.length
    engine.classify(grillEv.id, 'trash')
    engine.unclassify(grillEv.id)
    engine.confirmClassification()
    expect(listener.mock.calls.length).toBe(callsBeforeRateGuard)

    // Invalid defense cannot skip defend phase; valid rating moves to defend
    engine.submitRating(order1.rating.expert)
    expect(engine.getState().phase).toBe('defend')
    expect(engine.getState().customer.expression).toBe('skeptical')

    engine.submitDefense({ evidenceId: 'invalid-id', justificationId: 'j-1' })
    engine.submitDefense({ evidenceId: 'E11', justificationId: 'invalid-just' })
    expect(engine.getState().phase).toBe('defend')

    unsubscribe()
  })

  it('plays all 6 orders cleanly and scores 32/32 on a perfect run', () => {
    const engine = createGameEngine(mockOrders, { seed: 'perfect-run' })

    mockOrders.forEach((orderContent, index) => {
      expect(engine.getState().order.orderId).toBe(orderContent.orderId)
      expect(engine.getState().order.number).toBe(index + 1)

      solveOrderPerfectly(engine, orderContent)

      const feedbackState = engine.getState()
      expect(feedbackState.phase).toBe('feedback')
      expect(feedbackState.customer.expression).toBe('happy')
      expect(feedbackState.customer.line).toBe(orderContent.objection.expert.replyCorrect)
      expect(feedbackState.feedback?.score.earned).toBe(orderContent.evidence.length + 2)

      // Repeated submitDefense during feedback is ignored (score locked)
      const scoreAfterSubmit = feedbackState.score
      engine.submitDefense({
        evidenceId: orderContent.objection.expert.evidenceId,
        justificationId: orderContent.objection.expert.justificationId,
      })
      expect(engine.getState().score).toBe(scoreAfterSubmit)

      engine.nextOrder()
    })

    const finalState = engine.getState()
    expect(finalState.phase).toBe('completed')
    expect(finalState.score).toBe(32)
    expect(finalState.progress).toEqual({ completedOrders: 6, totalOrders: 6 })
    expect(finalState.customer.expression).toBe('happy')
    expect(finalState.feedback).toBeUndefined()
  })

  it('scores 0/32 on an all-incorrect run with disappointed customer mood', () => {
    const engine = createGameEngine(mockOrders, { seed: 'zero-run' })

    mockOrders.forEach((orderContent) => {
      solveOrderIncorrectly(engine, orderContent)
      const s = engine.getState()
      expect(s.phase).toBe('feedback')
      expect(s.feedback?.score.earned).toBe(0)
      expect(s.customer.expression).toBe('disappointed')
      expect(s.customer.line).toBe(orderContent.objection.expert.replyIncorrect)
      engine.nextOrder()
    })

    const finalState = engine.getState()
    expect(finalState.phase).toBe('completed')
    expect(finalState.score).toBe(0)
    expect(finalState.customer.expression).toBe('disappointed')
  })

  it('enforces Chef’s Choice hint budget: once per order, max 3 across session, disabled in feedback', () => {
    const twoOrders: OrderContent[] = [
      {
        ...mockOrders[0],
        hints: ['Classify hint 1', 'Rate hint 1', 'Defend hint 1'],
      },
      {
        ...mockOrders[1],
        hints: ['Classify hint 2'],
      },
      {
        ...mockOrders[2],
        hints: ['Classify hint 3'],
      },
      {
        ...mockOrders[3],
        hints: ['Classify hint 4'],
      },
    ]

    const engine = createGameEngine(twoOrders, { seed: 'hints', totalHints: 3 })

    // Multiple hint requests in the same step do not spend another hint or re-emit
    engine.requestHint()
    expect(engine.getState().hints).toEqual({
      remaining: 2,
      total: 3,
      current: 'Classify hint 1',
    })
    engine.requestHint()
    expect(engine.getState().hints.remaining).toBe(2)

    // Advancing to rate clears previous hint and lets player request distinct Stage 2 hint without spending another credit
    for (const ev of twoOrders[0].evidence) {
      engine.classify(ev.id, ev.expert.classification)
      if (ev.expert.classification === 'grill' && ev.expert.missingInfoId) {
        engine.selectMissingInfo(ev.id, ev.expert.missingInfoId)
      }
    }
    engine.confirmClassification()
    expect(engine.getState().hints.current).toBeUndefined()
    engine.requestHint()
    expect(engine.getState().hints).toEqual({
      remaining: 2,
      total: 3,
      current: 'Rate hint 1',
    })

    // Advancing to defend clears Stage 2 hint and serves distinct Stage 3 hint
    engine.submitRating(twoOrders[0].rating.expert)
    expect(engine.getState().hints.current).toBeUndefined()
    engine.requestHint()
    expect(engine.getState().hints).toEqual({
      remaining: 2,
      total: 3,
      current: 'Defend hint 1',
    })

    // Disabled during feedback
    engine.submitDefense({
      evidenceId: twoOrders[0].objection.expert.evidenceId,
      justificationId: twoOrders[0].objection.expert.justificationId,
    })
    expect(engine.getState().hints.current).toBeUndefined()
    engine.requestHint()
    expect(engine.getState().hints.remaining).toBe(2)
    engine.nextOrder()

    // Order 2 clears current hint and spends 2nd hint
    expect(engine.getState().hints.current).toBeUndefined()
    engine.requestHint()
    expect(engine.getState().hints.remaining).toBe(1)
    solveOrderPerfectly(engine, twoOrders[1])
    engine.nextOrder()

    // Order 3 spends 3rd (last) hint
    engine.requestHint()
    expect(engine.getState().hints.remaining).toBe(0)
    solveOrderPerfectly(engine, twoOrders[2])
    engine.nextOrder()

    // Order 4 has 0 remaining hints
    engine.requestHint()
    expect(engine.getState().hints).toEqual({
      remaining: 0,
      total: 3,
      current: undefined,
    })
  })
})
