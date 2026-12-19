import type { GameEngine } from '../types/engine'
import type {
  Classification,
  Defense,
  EvidenceCardData,
  GamePhase,
  GameState,
  GoalRating,
  ObjectionView,
  Option,
  OrderContent,
  OrderFeedback,
  OrderView,
  PlayerDecision,
  RatingOption,
} from '../types/game'
import { mockOrders } from '../ui/mocks/mockOrders'
import { DEFAULT_RATING_OPTIONS, VALID_CLASSIFICATIONS, VALID_GOAL_RATINGS } from './ratingOptions'
import { computeMaxScore, createScoreTracker, evaluateOrder, resolveCustomerExpression } from './scoring'
import { createRng, shuffleArray } from './shuffle'
import { assertValidOrders } from './validation'

export interface GameEngineOptions {
  /** Optional seed for deterministic shuffling of cards, missing-info options, and justifications. */
  seed?: number | string
  /** Total Chef's Choice hints available across the session (default 3). */
  totalHints?: number
  /** Custom rating scale options (defaults to TMMi v2.0 achievement scale). */
  ratingOptions?: readonly RatingOption[]
}

interface PreparedOrder {
  content: OrderContent
  view: OrderView
  objectionView: ObjectionView
  evidenceIds: ReadonlySet<string>
  missingInfoOptionIds: ReadonlySet<string>
  objectionEvidenceIds: ReadonlySet<string>
  objectionJustificationIds: ReadonlySet<string>
}

function stripEvidenceExpert(order: OrderContent): EvidenceCardData[] {
  return order.evidence.map(({ id, title, text, documentType, ingredient }) => ({
    id,
    title,
    text,
    documentType,
    ingredient,
  }))
}

function prepareOrders(orders: readonly OrderContent[], rng: () => number): PreparedOrder[] {
  const total = orders.length
  return orders.map((content, index) => {
    const shuffledEvidence = shuffleArray(stripEvidenceExpert(content), rng)
    const shuffledMissingInfo: Option[] = shuffleArray(content.missingInfoOptions, rng)
    const objectionEvidenceIdSet = new Set(content.objection.evidenceOptionIds)
    const shuffledObjectionJustifications = shuffleArray(content.objection.justifications, rng)

    const view: OrderView = {
      orderId: content.orderId,
      number: index + 1,
      total,
      unit: content.unit,
      processArea: content.processArea,
      burgerName: content.burgerName,
      goal: content.goal,
      description: content.description,
      recipe: content.recipe,
      evidence: shuffledEvidence,
      missingInfoOptions: shuffledMissingInfo,
    }

    const objectionView: ObjectionView = {
      customerLine: content.objection.customerLine,
      stakeholderRole: content.objection.stakeholderRole,
      evidenceOptions: shuffledEvidence.filter((card) => objectionEvidenceIdSet.has(card.id)),
      justifications: shuffledObjectionJustifications,
    }

    return {
      content,
      view,
      objectionView,
      evidenceIds: new Set(shuffledEvidence.map((card) => card.id)),
      missingInfoOptionIds: new Set(shuffledMissingInfo.map((opt) => opt.id)),
      objectionEvidenceIds: objectionEvidenceIdSet,
      objectionJustificationIds: new Set(shuffledObjectionJustifications.map((opt) => opt.id)),
    }
  })
}

/**
 * Creates the data-agnostic Test Kitchen (TMMi) game engine.
 * Enforces phase transitions, step gating, deterministic shuffling, first-attempt scoring,
 * Chef's Choice hint limits, and customer mood reactions.
 */
export function createGameEngine(
  orders: OrderContent[] = mockOrders,
  options: GameEngineOptions = {},
): GameEngine {
  assertValidOrders(orders)

  const totalHints = Math.max(0, Math.trunc(options.totalHints ?? 3))
  const rng = createRng(options.seed ?? Math.floor(Math.random() * 0x1_0000_0000))
  const prepared = prepareOrders(orders, rng)
  const ratingOptions: RatingOption[] = options.ratingOptions
    ? [...options.ratingOptions]
    : [...DEFAULT_RATING_OPTIONS]
  const totalMaxScore = computeMaxScore(orders)
  const scoreTracker = createScoreTracker()
  const listeners = new Set<() => void>()

  let orderIndex = 0
  let phase: GamePhase = 'classify'
  let decision: PlayerDecision = { classifications: {}, missingInfo: {} }
  let hintsRemaining = totalHints
  let hintUsedInCurrentOrder = false
  let currentHint: string | undefined
  let customerLine: string | undefined
  let feedback: OrderFeedback | undefined
  let state: GameState

  const currentOrder = (): PreparedOrder => prepared[orderIndex]

  function canConfirmClassification(order: PreparedOrder): boolean {
    for (const id of order.evidenceIds) {
      const classification = decision.classifications[id]
      if (classification === undefined) return false
      if (classification === 'grill') {
        const missingId = decision.missingInfo[id]
        if (missingId === undefined || !order.missingInfoOptionIds.has(missingId)) {
          return false
        }
      }
    }
    return true
  }

  function buildState(): GameState {
    const order = currentOrder()
    const totalScore = scoreTracker.getTotalScore()
    const showObjection = phase === 'defend' || phase === 'feedback'

    return {
      phase,
      order: order.view,
      decision,
      canConfirmClassification: phase === 'classify' && canConfirmClassification(order),
      ratingOptions,
      objection: showObjection ? order.objectionView : undefined,
      customer: {
        expression: resolveCustomerExpression({
          phase,
          feedback: phase === 'feedback' ? feedback : undefined,
          totalScore,
          totalMaxScore,
        }),
        line: customerLine,
      },
      feedback: phase === 'feedback' ? feedback : undefined,
      score: totalScore,
      hints: {
        remaining: hintsRemaining,
        total: totalHints,
        current: currentHint,
      },
      progress: {
        completedOrders: orderIndex + (phase === 'completed' ? 1 : 0),
        totalOrders: prepared.length,
      },
    }
  }

  function emit(): void {
    state = buildState()
    listeners.forEach((listener) => listener())
  }

  state = buildState()

  return {
    getState: () => state,

    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    classify(evidenceId: string, classification: Classification) {
      if (phase !== 'classify') return
      const order = currentOrder()
      if (!order.evidenceIds.has(evidenceId)) return
      if (!VALID_CLASSIFICATIONS.has(classification)) return

      const currentClass = decision.classifications[evidenceId]
      const hasMissingInfo = decision.missingInfo[evidenceId] !== undefined
      if (currentClass === classification && (classification === 'grill' || !hasMissingInfo)) {
        return
      }

      const missingInfo = { ...decision.missingInfo }
      if (classification !== 'grill') {
        delete missingInfo[evidenceId]
      }

      decision = {
        ...decision,
        classifications: { ...decision.classifications, [evidenceId]: classification },
        missingInfo,
      }
      emit()
    },

    unclassify(evidenceId: string) {
      if (phase !== 'classify') return
      const order = currentOrder()
      if (!order.evidenceIds.has(evidenceId)) return
      if (decision.classifications[evidenceId] === undefined) return

      const classifications = { ...decision.classifications }
      const missingInfo = { ...decision.missingInfo }
      delete classifications[evidenceId]
      delete missingInfo[evidenceId]

      decision = { ...decision, classifications, missingInfo }
      emit()
    },

    selectMissingInfo(evidenceId: string, optionId: string) {
      if (phase !== 'classify') return
      const order = currentOrder()
      if (decision.classifications[evidenceId] !== 'grill') return
      if (!order.missingInfoOptionIds.has(optionId)) return
      if (decision.missingInfo[evidenceId] === optionId) return

      decision = {
        ...decision,
        missingInfo: { ...decision.missingInfo, [evidenceId]: optionId },
      }
      emit()
    },

    confirmClassification() {
      if (phase !== 'classify') return
      if (!canConfirmClassification(currentOrder())) return
      phase = 'rate'
      currentHint = undefined
      emit()
    },

    submitRating(rating: GoalRating) {
      if (phase !== 'rate') return
      if (!VALID_GOAL_RATINGS.has(rating)) return

      decision = { ...decision, rating }
      customerLine = currentOrder().content.objection.customerLine
      phase = 'defend'
      currentHint = undefined
      emit()
    },

    submitDefense(defense: Defense) {
      if (phase !== 'defend') return
      const order = currentOrder()
      if (
        !defense ||
        !order.objectionEvidenceIds.has(defense.evidenceId) ||
        !order.objectionJustificationIds.has(defense.justificationId)
      ) {
        return
      }

      const recordedDefense: Defense = {
        evidenceId: defense.evidenceId,
        justificationId: defense.justificationId,
      }
      decision = { ...decision, defense: recordedDefense }

      const orderFeedback = evaluateOrder(
        order.content,
        order.view.evidence,
        decision,
        recordedDefense,
      )
      feedback = orderFeedback
      scoreTracker.recordFirstAttempt(order.content.orderId, orderFeedback.score.earned)
      customerLine = orderFeedback.objection.isCorrect
        ? order.content.objection.expert.replyCorrect
        : order.content.objection.expert.replyIncorrect
      phase = 'feedback'
      currentHint = undefined
      emit()
    },

    requestHint() {
      if (phase === 'feedback' || phase === 'completed') return
      if (currentHint !== undefined) return

      const hints = currentOrder().content.hints
      const phaseIndex = phase === 'classify' ? 0 : phase === 'rate' ? 1 : 2
      const hintText = hints[Math.min(phaseIndex, hints.length - 1)]

      if (hintUsedInCurrentOrder) {
        currentHint = hintText
        emit()
        return
      }

      if (hintsRemaining <= 0) return
      hintsRemaining -= 1
      hintUsedInCurrentOrder = true
      currentHint = hintText
      emit()
    },

    nextOrder() {
      if (phase !== 'feedback') return

      if (orderIndex === prepared.length - 1) {
        phase = 'completed'
        feedback = undefined
        currentHint = undefined
        customerLine = undefined
      } else {
        orderIndex += 1
        phase = 'classify'
        decision = { classifications: {}, missingInfo: {} }
        feedback = undefined
        currentHint = undefined
        hintUsedInCurrentOrder = false
        customerLine = undefined
      }
      emit()
    },
  }
}
