import type { GameEngine } from '../../types/engine'
import type {
  Classification,
  Defense,
  GameState,
  GoalRating,
  OrderContent,
  OrderFeedback,
  OrderView,
  PlayerDecision,
} from '../../types/game'
import { ratingOptions } from '../../data/content'
import { mockOrders } from './mockOrders'

/**
 * Minimal in-memory engine so the UI can be built before the real engine exists.
 * Scoring and checks here are naive stand-ins, NOT the real game rules.
 */
export function createMockEngine(
  orders: OrderContent[] = mockOrders,
  { totalHints = 3 }: { totalHints?: number } = {},
): GameEngine {
  let orderIndex = 0
  let decision: PlayerDecision = { classifications: {}, missingInfo: {} }
  let phase: GameState['phase'] = 'classify'
  let score = 0
  let hintsRemaining = totalHints
  let currentHint: string | undefined
  let customerLine: string | undefined
  let feedback: OrderFeedback | undefined
  const listeners = new Set<() => void>()
  let state: GameState

  const content = () => orders[orderIndex]

  function toView(o: OrderContent, i: number): OrderView {
    return {
      orderId: o.orderId,
      number: i + 1,
      total: orders.length,
      unit: o.unit,
      processArea: o.processArea,
      burgerName: o.burgerName,
      goal: o.goal,
      description: o.description,
      recipe: o.recipe,
      evidence: o.evidence.map(({ id, title, text, documentType, ingredient }) => ({
        id,
        title,
        text,
        documentType,
        ingredient,
      })),
      missingInfoOptions: o.missingInfoOptions,
    }
  }

  function canConfirm(): boolean {
    return content().evidence.every((e) => {
      const c = decision.classifications[e.id]
      return c !== undefined && (c !== 'grill' || decision.missingInfo[e.id] !== undefined)
    })
  }

  function buildState(): GameState {
    const o = content()
    const view = toView(o, orderIndex)
    const showObjection = phase === 'defend' || phase === 'feedback'
    return {
      phase,
      order: view,
      decision,
      canConfirmClassification: phase === 'classify' && canConfirm(),
      ratingOptions,
      objection: showObjection
        ? {
            customerLine: o.objection.customerLine,
            stakeholderRole: o.objection.stakeholderRole,
            evidenceOptions: view.evidence.filter((e) => o.objection.evidenceOptionIds.includes(e.id)),
            justifications: o.objection.justifications,
          }
        : undefined,
      customer: {
        expression:
          phase === 'feedback' ? (feedback?.objection.isCorrect ? 'happy' : 'disappointed')
          : phase === 'defend' ? 'skeptical'
          : 'neutral',
        line: customerLine,
      },
      feedback: phase === 'feedback' ? feedback : undefined,
      score,
      hints: { remaining: hintsRemaining, total: totalHints, current: currentHint },
      progress: { completedOrders: orderIndex + (phase === 'completed' ? 1 : 0), totalOrders: orders.length },
    }
  }

  function emit() {
    state = buildState()
    listeners.forEach((l) => l())
  }

  function buildFeedback(defense: Defense): OrderFeedback {
    const o = content()
    const view = toView(o, orderIndex)
    const opt = (id?: string) => o.missingInfoOptions.find((m) => m.id === id)
    const evidence = o.evidence.map((e, i) => {
      const player = decision.classifications[e.id] as Classification
      const isCorrect =
        player === e.expert.classification &&
        (player !== 'grill' || decision.missingInfo[e.id] === e.expert.missingInfoId)
      return {
        evidence: view.evidence[i],
        player,
        expert: e.expert.classification,
        isCorrect,
        playerMissingInfo: opt(decision.missingInfo[e.id]),
        expertMissingInfo: opt(e.expert.missingInfoId),
        explanation: e.expert.explanation,
        reference: { reference: e.expert.reference, sourcePage: e.expert.sourcePage },
      }
    })
    const ratingCorrect = decision.rating === o.rating.expert
    const defenseCorrect =
      defense.evidenceId === o.objection.expert.evidenceId &&
      defense.justificationId === o.objection.expert.justificationId
    const earned = evidence.filter((e) => e.isCorrect).length + Number(ratingCorrect) + Number(defenseCorrect)
    return {
      evidence,
      rating: {
        player: decision.rating as GoalRating,
        expert: o.rating.expert,
        isCorrect: ratingCorrect,
        explanation: o.rating.explanation,
        reference: { reference: o.rating.reference, sourcePage: o.rating.sourcePage },
      },
      objection: {
        playerDefense: defense,
        expertDefense: {
          evidenceId: o.objection.expert.evidenceId,
          justificationId: o.objection.expert.justificationId,
        },
        isCorrect: defenseCorrect,
        explanation: o.objection.expert.explanation,
      },
      score: { earned, max: o.evidence.length + 2 },
    }
  }

  const hasEvidence = (id: string) => content().evidence.some((e) => e.id === id)

  state = buildState()

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    classify(evidenceId, classification) {
      if (phase !== 'classify' || !hasEvidence(evidenceId)) return
      const missingInfo = { ...decision.missingInfo }
      if (classification !== 'grill') delete missingInfo[evidenceId]
      decision = {
        ...decision,
        classifications: { ...decision.classifications, [evidenceId]: classification },
        missingInfo,
      }
      emit()
    },
    unclassify(evidenceId) {
      if (phase !== 'classify' || !hasEvidence(evidenceId)) return
      const classifications = { ...decision.classifications }
      const missingInfo = { ...decision.missingInfo }
      delete classifications[evidenceId]
      delete missingInfo[evidenceId]
      decision = { ...decision, classifications, missingInfo }
      emit()
    },
    selectMissingInfo(evidenceId, optionId) {
      if (phase !== 'classify' || decision.classifications[evidenceId] !== 'grill') return
      if (!content().missingInfoOptions.some((m) => m.id === optionId)) return
      decision = { ...decision, missingInfo: { ...decision.missingInfo, [evidenceId]: optionId } }
      emit()
    },
    confirmClassification() {
      if (phase !== 'classify' || !canConfirm()) return
      phase = 'rate'
      emit()
    },
    submitRating(rating) {
      if (phase !== 'rate') return
      decision = { ...decision, rating }
      phase = 'defend'
      customerLine = content().objection.customerLine
      emit()
    },
    submitDefense(defense) {
      if (phase !== 'defend') return
      decision = { ...decision, defense }
      feedback = buildFeedback(defense)
      score += feedback.score.earned
      customerLine = feedback.objection.isCorrect
        ? content().objection.expert.replyCorrect
        : content().objection.expert.replyIncorrect
      phase = 'feedback'
      emit()
    },
    requestHint() {
      if (phase === 'feedback' || phase === 'completed' || hintsRemaining <= 0) return
      hintsRemaining -= 1
      currentHint = content().hints[0]
      emit()
    },
    nextOrder() {
      if (phase !== 'feedback') return
      if (orderIndex === orders.length - 1) {
        phase = 'completed'
      } else {
        orderIndex += 1
        phase = 'classify'
        decision = { classifications: {}, missingInfo: {} }
        feedback = undefined
        currentHint = undefined
        customerLine = undefined
      }
      emit()
    },
  }
}
