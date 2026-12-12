import { describe, expect, it } from 'vitest'
import type { EvidenceCardData, PlayerDecision } from '../types/game'
import { mockOrders } from '../ui/mocks/mockOrders'
import {
  computeMaxScore,
  createScoreTracker,
  evaluateOrder,
  resolveCustomerExpression,
  resolveFeedbackExpression,
} from './scoring'

function toCards(orderIndex: number): EvidenceCardData[] {
  return mockOrders[orderIndex].evidence.map(({ id, title, text, documentType, ingredient }) => ({
    id,
    title,
    text,
    documentType,
    ingredient,
  }))
}

describe('scoring', () => {
  it('computes max score across mockOrders as 32 (20 cards + 6 ratings + 6 objections)', () => {
    expect(computeMaxScore(mockOrders)).toBe(32)
  })

  it('evaluates shuffled evidence cards by id rather than array position', () => {
    const order = mockOrders[0]
    const reversedCards = toCards(0).reverse()
    const decision: PlayerDecision = {
      classifications: Object.fromEntries(order.evidence.map((e) => [e.id, e.expert.classification])),
      missingInfo: Object.fromEntries(
        order.evidence
          .filter((e) => e.expert.classification === 'grill')
          .map((e) => [e.id, e.expert.missingInfoId!]),
      ),
      rating: order.rating.expert,
    }
    const defense = {
      evidenceId: order.objection.expert.evidenceId,
      justificationId: order.objection.expert.justificationId,
    }

    const feedback = evaluateOrder(order, reversedCards, decision, defense)
    expect(feedback.score).toEqual({ earned: 6, max: 6 })
    expect(feedback.evidence.map((f) => f.evidence.id)).toEqual(reversedCards.map((c) => c.id))
    expect(feedback.evidence.every((f) => f.isCorrect)).toBe(true)
    expect(feedback.rating.isCorrect).toBe(true)
    expect(feedback.objection.isCorrect).toBe(true)
  })

  it('requires both grill classification and matching missingInfoId for grill points', () => {
    const order = mockOrders[0]
    const cards = toCards(0)
    const grillEvidence = order.evidence.find((e) => e.expert.classification === 'grill')!
    const wrongMissingInfo = order.missingInfoOptions.find(
      (opt) => opt.id !== grillEvidence.expert.missingInfoId,
    )!

    const decision: PlayerDecision = {
      classifications: Object.fromEntries(order.evidence.map((e) => [e.id, e.expert.classification])),
      missingInfo: { [grillEvidence.id]: wrongMissingInfo.id },
      rating: order.rating.expert,
    }
    const defense = {
      evidenceId: order.objection.expert.evidenceId,
      justificationId: order.objection.expert.justificationId,
    }

    const feedback = evaluateOrder(order, cards, decision, defense)
    const grillRow = feedback.evidence.find((e) => e.evidence.id === grillEvidence.id)!
    expect(grillRow.isCorrect).toBe(false)
    expect(grillRow.playerMissingInfo?.id).toBe(wrongMissingInfo.id)
    expect(grillRow.expertMissingInfo?.id).toBe(grillEvidence.expert.missingInfoId)
    expect(feedback.score).toEqual({ earned: 5, max: 6 })
  })

  it('locks per-order score on first submission to prevent point farming', () => {
    const tracker = createScoreTracker()
    expect(tracker.recordFirstAttempt('order-1', 4)).toBe(true)
    expect(tracker.recordFirstAttempt('order-1', 6)).toBe(false)
    expect(tracker.hasScored('order-1')).toBe(true)
    expect(tracker.getLockedScore('order-1')).toBe(4)
    expect(tracker.getTotalScore()).toBe(4)

    expect(tracker.recordFirstAttempt('order-2', 5)).toBe(true)
    expect(tracker.getTotalScore()).toBe(9)
  })

  it('resolves customer expressions consistently across phases and accuracy bands', () => {
    expect(resolveFeedbackExpression(5, 6, true)).toBe('happy')
    expect(resolveFeedbackExpression(3, 6, true)).toBe('confused')
    expect(resolveFeedbackExpression(4, 6, false)).toBe('confused')
    expect(resolveFeedbackExpression(2, 6, false)).toBe('disappointed')

    expect(
      resolveCustomerExpression({ phase: 'classify', totalScore: 0, totalMaxScore: 32 }),
    ).toBe('neutral')
    expect(
      resolveCustomerExpression({ phase: 'rate', totalScore: 0, totalMaxScore: 32 }),
    ).toBe('neutral')
    expect(
      resolveCustomerExpression({ phase: 'defend', totalScore: 0, totalMaxScore: 32 }),
    ).toBe('skeptical')
    expect(
      resolveCustomerExpression({ phase: 'completed', totalScore: 24, totalMaxScore: 32 }),
    ).toBe('happy')
    expect(
      resolveCustomerExpression({ phase: 'completed', totalScore: 16, totalMaxScore: 32 }),
    ).toBe('neutral')
    expect(
      resolveCustomerExpression({ phase: 'completed', totalScore: 10, totalMaxScore: 32 }),
    ).toBe('disappointed')
  })
})
