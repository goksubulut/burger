import type { GameEngine } from '../types/engine'
import type { Classification, Defense, GameState, GoalRating } from '../types/game'
import type { SessionStore } from './sessionStore'
import type { EngineAction, EvidenceDecisionRecord, OrderResultSummary } from './types'

const defaultNow = () => new Date().toISOString()

export function summarizeOrderFeedback(
  state: GameState,
  completedAt: string = defaultNow(),
): OrderResultSummary | null {
  if (state.phase !== 'feedback' || !state.feedback) return null

  const { feedback, order } = state
  const evidenceDecisions: EvidenceDecisionRecord[] = feedback.evidence.map((item) => ({
    evidenceId: item.evidence.id,
    player: item.player,
    expert: item.expert,
    playerMissingInfoId: item.playerMissingInfo?.id,
    expertMissingInfoId: item.expertMissingInfo?.id,
    isCorrect: item.isCorrect,
  }))

  return {
    orderId: order.orderId,
    orderNumber: order.number,
    unit: order.unit,
    processArea: order.processArea,
    earned: feedback.score.earned,
    max: feedback.score.max,
    evidenceCorrect: feedback.evidence.filter((e) => e.isCorrect).length,
    evidenceTotal: feedback.evidence.length,
    ratingPlayer: feedback.rating.player,
    ratingExpert: feedback.rating.expert,
    ratingCorrect: feedback.rating.isCorrect,
    defenseEvidenceId: feedback.objection.playerDefense.evidenceId,
    defenseJustificationId: feedback.objection.playerDefense.justificationId,
    defenseCorrect: feedback.objection.isCorrect,
    evidenceDecisions,
    completedAt,
  }
}

function canApplyAction(state: GameState, action: EngineAction): boolean {
  switch (action.type) {
    case 'classify':
    case 'unclassify':
      return (
        state.phase === 'classify' &&
        state.order.evidence.some((item) => item.id === action.evidenceId)
      )
    case 'selectMissingInfo':
      return (
        state.phase === 'classify' &&
        state.decision.classifications[action.evidenceId] === 'grill' &&
        state.order.missingInfoOptions.some((option) => option.id === action.optionId)
      )
    case 'confirmClassification':
      return state.phase === 'classify' && state.canConfirmClassification
    case 'submitRating':
      return state.phase === 'rate'
    case 'submitDefense':
      return (
        state.phase === 'defend' &&
        state.objection !== undefined &&
        state.objection.evidenceOptions.some((item) => item.id === action.defense.evidenceId) &&
        state.objection.justifications.some((item) => item.id === action.defense.justificationId)
      )
    case 'requestHint':
      return state.phase !== 'feedback' && state.phase !== 'completed'
    case 'nextOrder':
      return state.phase === 'feedback'
  }
}

function dispatchAction(engine: GameEngine, action: EngineAction): void {
  switch (action.type) {
    case 'classify':
      engine.classify(action.evidenceId, action.classification)
      break
    case 'unclassify':
      engine.unclassify(action.evidenceId)
      break
    case 'selectMissingInfo':
      engine.selectMissingInfo(action.evidenceId, action.optionId)
      break
    case 'confirmClassification':
      engine.confirmClassification()
      break
    case 'submitRating':
      engine.submitRating(action.rating)
      break
    case 'submitDefense':
      engine.submitDefense(action.defense)
      break
    case 'requestHint':
      engine.requestHint()
      break
    case 'nextOrder':
      engine.nextOrder()
      break
  }
}

export interface ReplayResult {
  applied: number
  skipped: number
  summaries: OrderResultSummary[]
}

export function replayEngineActions(
  engine: GameEngine,
  actions: readonly EngineAction[],
): ReplayResult {
  let applied = 0
  let skipped = 0
  const summaries: OrderResultSummary[] = []
  const seenOrderIds = new Set<string>()

  for (let i = 0; i < actions.length; i += 1) {
    const action = actions[i]
    const before = engine.getState()
    if (!canApplyAction(before, action)) {
      skipped += actions.length - i
      break
    }
    dispatchAction(engine, action)
    const after = engine.getState()
    if (before === after) {
      skipped += actions.length - i
      break
    }
    applied += 1
    if (after.phase === 'feedback' && !seenOrderIds.has(after.order.orderId)) {
      const summary = summarizeOrderFeedback(after, action.at)
      if (summary) {
        seenOrderIds.add(summary.orderId)
        summaries.push(summary)
      }
    }
  }

  return { applied, skipped, summaries }
}

export function createPersistedEngine(
  baseEngine: GameEngine,
  store: SessionStore,
  options?: { now?: () => string },
): GameEngine {
  const now = options?.now ?? defaultNow

  const initialSession = store.getSession()
  if (initialSession.game.actions.length > 0) {
    const replay = replayEngineActions(baseEngine, initialSession.game.actions)
    const state = baseEngine.getState()

    const mergedOrders = [...initialSession.game.completedOrders]
    for (const summary of replay.summaries) {
      if (!mergedOrders.some((existing) => existing.orderId === summary.orderId)) {
        mergedOrders.push(summary)
      }
    }

    const nextActions =
      replay.skipped > 0
        ? initialSession.game.actions.slice(0, replay.applied)
        : initialSession.game.actions
    const nextMaxScore = mergedOrders.reduce((sum, item) => sum + item.max, 0)
    const nextHintsUsed = Math.max(0, state.hints.total - state.hints.remaining)
    const nextCompletedAt =
      state.phase === 'completed'
        ? initialSession.game.completedAt ?? now()
        : initialSession.game.completedAt

    const needsReconcile =
      nextActions.length !== initialSession.game.actions.length ||
      mergedOrders.length !== initialSession.game.completedOrders.length ||
      initialSession.game.currentOrderNumber !== state.order.number ||
      initialSession.game.totalOrders !== state.order.total ||
      initialSession.game.lastPhase !== state.phase ||
      initialSession.game.score !== state.score ||
      initialSession.game.maxScore !== nextMaxScore ||
      initialSession.game.hintsUsed !== nextHintsUsed ||
      initialSession.game.completedAt !== nextCompletedAt

    if (needsReconcile) {
      store.update((session) => ({
        ...session,
        game: {
          ...session.game,
          actions: nextActions,
          completedOrders: mergedOrders,
          hintsUsed: nextHintsUsed,
          currentOrderNumber: state.order.number,
          totalOrders: state.order.total,
          lastPhase: state.phase,
          score: state.score,
          maxScore: nextMaxScore,
          completedAt: nextCompletedAt,
        },
      }))
    }
  }

  const recordAndRun = (buildAction: (at: string) => EngineAction, run: () => void) => {
    const before = baseEngine.getState()
    run()
    const after = baseEngine.getState()
    if (before === after) return

    const timestamp = now()
    const action = buildAction(timestamp)

    store.update((session) => {
      const prevOrders = session.game.completedOrders
      let completedOrders = prevOrders
      if (after.phase === 'feedback') {
        const summary = summarizeOrderFeedback(after, timestamp)
        if (summary && !prevOrders.some((item) => item.orderId === summary.orderId)) {
          completedOrders = [...prevOrders, summary]
        }
      }

      const maxScore = completedOrders.reduce((sum, item) => sum + item.max, 0)
      const nextResumeStage =
        session.resumeStage === 'menu' ||
        session.resumeStage === 'pre-test' ||
        session.resumeStage === 'dossier' ||
        session.resumeStage === 'briefing'
          ? 'game'
          : session.resumeStage

      return {
        ...session,
        resumeStage: nextResumeStage,
        game: {
          ...session.game,
          actions: [...session.game.actions, action],
          completedOrders,
          hintsUsed: Math.max(0, after.hints.total - after.hints.remaining),
          currentOrderNumber: after.order.number,
          totalOrders: after.order.total,
          lastPhase: after.phase,
          score: after.score,
          maxScore,
          startedAt: session.game.startedAt ?? timestamp,
          completedAt:
            after.phase === 'completed'
              ? session.game.completedAt ?? timestamp
              : session.game.completedAt,
        },
      }
    })
  }

  return {
    getState: () => baseEngine.getState(),
    subscribe: (listener) => baseEngine.subscribe(listener),

    classify(evidenceId: string, classification: Classification) {
      recordAndRun(
        (at) => ({ type: 'classify', evidenceId, classification, at }),
        () => baseEngine.classify(evidenceId, classification),
      )
    },
    unclassify(evidenceId: string) {
      recordAndRun(
        (at) => ({ type: 'unclassify', evidenceId, at }),
        () => baseEngine.unclassify(evidenceId),
      )
    },
    selectMissingInfo(evidenceId: string, optionId: string) {
      recordAndRun(
        (at) => ({ type: 'selectMissingInfo', evidenceId, optionId, at }),
        () => baseEngine.selectMissingInfo(evidenceId, optionId),
      )
    },
    confirmClassification() {
      recordAndRun(
        (at) => ({ type: 'confirmClassification', at }),
        () => baseEngine.confirmClassification(),
      )
    },
    submitRating(rating: GoalRating) {
      recordAndRun(
        (at) => ({ type: 'submitRating', rating, at }),
        () => baseEngine.submitRating(rating),
      )
    },
    submitDefense(defense: Defense) {
      recordAndRun(
        (at) => ({ type: 'submitDefense', defense, at }),
        () => baseEngine.submitDefense(defense),
      )
    },
    requestHint() {
      recordAndRun(
        (at) => ({ type: 'requestHint', at }),
        () => baseEngine.requestHint(),
      )
    },
    nextOrder() {
      recordAndRun(
        (at) => ({ type: 'nextOrder', at }),
        () => baseEngine.nextOrder(),
      )
    },
  }
}
