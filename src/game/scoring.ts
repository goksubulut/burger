import type {
  Classification,
  CustomerExpression,
  Defense,
  EvidenceCardData,
  EvidenceContent,
  EvidenceFeedback,
  GamePhase,
  GoalRating,
  OrderContent,
  OrderFeedback,
  PlayerDecision,
} from '../types/game'

export interface ScoreTracker {
  recordFirstAttempt(orderId: string, earned: number): boolean
  getLockedScore(orderId: string): number | undefined
  getTotalScore(): number
  hasScored(orderId: string): boolean
}

/** Computes the maximum attainable points across all orders (1 per evidence card + 1 rating + 1 objection). */
export function computeMaxScore(orders: readonly OrderContent[]): number {
  return orders.reduce((sum, order) => sum + order.evidence.length + 2, 0)
}

/** Evaluates a completed order against expert ground truth, matching shuffled cards by ID. */
export function evaluateOrder(
  order: OrderContent,
  orderedEvidence: readonly EvidenceCardData[],
  decision: PlayerDecision,
  defense: Defense,
): OrderFeedback {
  const evidenceById = new Map<string, EvidenceContent>(order.evidence.map((ev) => [ev.id, ev]))
  const findMissingInfoOption = (id?: string) =>
    id !== undefined ? order.missingInfoOptions.find((opt) => opt.id === id) : undefined

  const evidenceFeedback: EvidenceFeedback[] = orderedEvidence.map((card) => {
    const content = evidenceById.get(card.id)
    if (!content) {
      throw new Error(`Evidence card "${card.id}" not found in order "${order.orderId}".`)
    }
    const player = decision.classifications[card.id] as Classification
    const playerMissingInfoId = player === 'grill' ? decision.missingInfo[card.id] : undefined
    const isCorrect =
      player === content.expert.classification &&
      (content.expert.classification !== 'grill' || playerMissingInfoId === content.expert.missingInfoId)

    return {
      evidence: card,
      player,
      expert: content.expert.classification,
      isCorrect,
      playerMissingInfo: findMissingInfoOption(playerMissingInfoId),
      expertMissingInfo: findMissingInfoOption(content.expert.missingInfoId),
      explanation: content.expert.explanation,
      reference: {
        reference: content.expert.reference,
        sourcePage: content.expert.sourcePage,
      },
    }
  })

  const playerRating = decision.rating as GoalRating
  const ratingCorrect = playerRating === order.rating.expert
  const defenseCorrect =
    defense.evidenceId === order.objection.expert.evidenceId &&
    defense.justificationId === order.objection.expert.justificationId

  const earned =
    evidenceFeedback.filter((item) => item.isCorrect).length +
    Number(ratingCorrect) +
    Number(defenseCorrect)

  return {
    evidence: evidenceFeedback,
    rating: {
      player: playerRating,
      expert: order.rating.expert,
      isCorrect: ratingCorrect,
      explanation: order.rating.explanation,
      reference: {
        reference: order.rating.reference,
        sourcePage: order.rating.sourcePage,
      },
    },
    objection: {
      playerDefense: defense,
      expertDefense: {
        evidenceId: order.objection.expert.evidenceId,
        justificationId: order.objection.expert.justificationId,
      },
      isCorrect: defenseCorrect,
      explanation: order.objection.expert.explanation,
    },
    score: {
      earned,
      max: order.evidence.length + 2,
    },
  }
}

/** Tracks per-order scores and locks each order after its first submission to prevent point farming. */
export function createScoreTracker(): ScoreTracker {
  const lockedByOrder = new Map<string, number>()

  return {
    recordFirstAttempt(orderId: string, earned: number): boolean {
      if (lockedByOrder.has(orderId)) return false
      lockedByOrder.set(orderId, earned)
      return true
    },
    getLockedScore(orderId: string): number | undefined {
      return lockedByOrder.get(orderId)
    },
    getTotalScore(): number {
      let total = 0
      for (const value of lockedByOrder.values()) {
        total += value
      }
      return total
    },
    hasScored(orderId: string): boolean {
      return lockedByOrder.has(orderId)
    },
  }
}

/** Determines customer expression during feedback from accuracy ratio and objection outcome. */
export function resolveFeedbackExpression(
  earned: number,
  max: number,
  objectionCorrect: boolean,
): CustomerExpression {
  const ratio = max > 0 ? earned / max : 0
  if (objectionCorrect && ratio >= 0.7) return 'happy'
  if (objectionCorrect || ratio >= 0.5) return 'confused'
  return 'disappointed'
}

/** Resolves the customer's portrait expression for the current game phase without leaking expert truth early. */
export function resolveCustomerExpression({
  phase,
  feedback,
  totalScore,
  totalMaxScore,
}: {
  phase: GamePhase
  feedback?: OrderFeedback
  totalScore: number
  totalMaxScore: number
}): CustomerExpression {
  switch (phase) {
    case 'classify':
    case 'rate':
      return 'neutral'
    case 'defend':
      return 'skeptical'
    case 'feedback':
      return feedback
        ? resolveFeedbackExpression(
            feedback.score.earned,
            feedback.score.max,
            feedback.objection.isCorrect,
          )
        : 'neutral'
    case 'completed': {
      const ratio = totalMaxScore > 0 ? totalScore / totalMaxScore : 0
      if (ratio >= 0.75) return 'happy'
      if (ratio >= 0.5) return 'neutral'
      return 'disappointed'
    }
  }
}
