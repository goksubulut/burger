import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { audioController } from '../audio/cozyMusic'
import { orders as realOrders, ratingOptions as realRatingOptions } from '../data/content'
import { createGameEngine } from '../game'
import {
  createPersistedEngine,
  createSessionStore,
  type LearningStage,
  type SessionStore,
} from '../storage'
import type { GameEngine } from '../types/engine'
import { mockOrders } from '../ui/mocks/mockOrders'
import { AssessmentPage } from './assessment/AssessmentPage'
import {
  drawBalancedAssessmentPair,
  resolveQuestionsByIds,
  type GradedAssessment,
} from './assessment/questions'
import { CompanyDossierPage } from './CompanyDossierPage'
import { GamePage } from './GamePage'
import { HowToPlayPage } from './HowToPlayPage'
import { MainMenuPage } from './MainMenuPage'
import { ResultsPage } from './ResultsPage'

export interface LearningFlowProps {
  /** Optional custom SessionStore (primarily for testing). */
  store?: SessionStore
  /** Factory for the underlying GameEngine (defaults to real TMMi GameEngine + orders.json). */
  createBaseEngine?: (seed: string) => GameEngine
}

function createDefaultEngine(seed: string): GameEngine {
  const activeOrders = realOrders.length > 0 ? realOrders : mockOrders
  return createGameEngine(activeOrders, {
    ratingOptions: realRatingOptions,
    seed,
  })
}

export function LearningFlow({
  store: providedStore,
  createBaseEngine = createDefaultEngine,
}: LearningFlowProps) {
  const [store] = useState<SessionStore>(() => providedStore ?? createSessionStore())
  const session = useSyncExternalStore(store.subscribe, store.getSession)
  const [engine, setEngine] = useState<GameEngine>(() =>
    createPersistedEngine(createBaseEngine(store.getSession().sessionId), store),
  )
  const [returnStage, setReturnStage] = useState<LearningStage>('menu')

  // Record active elapsed time spent in each learning stage for anonymous pilot metrics.
  const stageEnteredAtRef = useRef<number | null>(null)
  const activeStageRef = useRef<LearningStage>(session.currentStage)

  useEffect(() => {
    const nowMs = Date.now()
    if (stageEnteredAtRef.current === null) {
      stageEnteredAtRef.current = nowMs
      activeStageRef.current = session.currentStage
      return
    }
    const previousStage = activeStageRef.current
    if (previousStage !== session.currentStage) {
      store.recordDuration(previousStage, nowMs - stageEnteredAtRef.current)
      activeStageRef.current = session.currentStage
      stageEnteredAtRef.current = nowMs
    }
  }, [session.currentStage, store])

  useEffect(() => {
    const unlockOnce = () => {
      audioController.unlock()
      window.removeEventListener('pointerdown', unlockOnce)
      window.removeEventListener('keydown', unlockOnce)
    }
    window.addEventListener('pointerdown', unlockOnce, { passive: true })
    window.addEventListener('keydown', unlockOnce, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', unlockOnce)
      window.removeEventListener('keydown', unlockOnce)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (stageEnteredAtRef.current !== null) {
        store.recordDuration(activeStageRef.current, Date.now() - stageEnteredAtRef.current)
      }
    }
  }, [store])

  const goToStage = useCallback(
    (stage: LearningStage) => {
      store.update((s) => ({
        ...s,
        currentStage: stage,
        hasVisitedHowToPlay: s.hasVisitedHowToPlay || stage === 'how-to-play',
        hasVisitedDossier: s.hasVisitedDossier || stage === 'dossier',
      }))
    },
    [store],
  )

  const handleGoHome = useCallback(() => {
    setReturnStage('menu')
    goToStage('menu')
  }, [goToStage])

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      !navigator.userAgent.includes('jsdom') &&
      typeof window.scrollTo === 'function'
    ) {
      window.scrollTo(0, 0)
    }
  }, [session.currentStage])

  const openInfoStage = useCallback(
    (stage: 'how-to-play' | 'dossier', from: LearningStage) => {
      setReturnStage(from)
      goToStage(stage)
    },
    [goToStage],
  )

  const handleStartNew = useCallback(() => {
    const fresh = store.reset()
    const freshEngine = createPersistedEngine(createBaseEngine(fresh.sessionId), store)
    setEngine(freshEngine)
    const nowIso = new Date().toISOString()
    const { preQuestionIds, postQuestionIds } = drawBalancedAssessmentPair()
    store.update((s) => ({
      ...s,
      currentStage: 'pre-test',
      resumeStage: 'pre-test',
      preTest: { ...s.preTest, questionIds: preQuestionIds, startedAt: nowIso },
      postTest: { ...s.postTest, questionIds: postQuestionIds },
    }))
  }, [createBaseEngine, store])

  const handleContinue = useCallback(() => {
    const target = session.resumeStage === 'menu' ? 'pre-test' : session.resumeStage
    goToStage(target)
  }, [goToStage, session.resumeStage])

  const handlePreTestAnswer = useCallback(
    (questionId: string, optionId: string) => {
      const nowIso = new Date().toISOString()
      store.update((s) => ({
        ...s,
        resumeStage: s.resumeStage === 'menu' ? 'pre-test' : s.resumeStage,
        preTest: {
          ...s.preTest,
          startedAt: s.preTest.startedAt ?? nowIso,
          answers: { ...s.preTest.answers, [questionId]: optionId },
        },
      }))
    },
    [store],
  )

  const handlePreTestComplete = useCallback(
    (result: GradedAssessment) => {
      const nowIso = new Date().toISOString()
      setReturnStage('menu')
      store.update((s) => ({
        ...s,
        currentStage: 'dossier',
        resumeStage: 'dossier',
        preTest: {
          ...s.preTest,
          score: result.score,
          total: result.total,
          byObjective: result.byObjective,
          byUnit: result.byUnit,
          completedAt: nowIso,
        },
      }))
    },
    [store],
  )

  const handleEnterKitchen = useCallback(() => {
    store.update((s) => ({
      ...s,
      currentStage: 'game',
      resumeStage: 'game',
      hasVisitedDossier: true,
    }))
  }, [store])

  const handleOrdersComplete = useCallback(() => {
    const nowIso = new Date().toISOString()
    store.update((s) => {
      if (s.currentStage !== 'game') return s
      return {
        ...s,
        currentStage: 'post-test',
        resumeStage: 'post-test',
        postTest: {
          ...s.postTest,
          startedAt: s.postTest.startedAt ?? nowIso,
        },
      }
    })
  }, [store])

  const handlePostTestAnswer = useCallback(
    (questionId: string, optionId: string) => {
      const nowIso = new Date().toISOString()
      store.update((s) => ({
        ...s,
        resumeStage: 'post-test',
        postTest: {
          ...s.postTest,
          startedAt: s.postTest.startedAt ?? nowIso,
          answers: { ...s.postTest.answers, [questionId]: optionId },
        },
      }))
    },
    [store],
  )

  const handlePostTestComplete = useCallback(
    (result: GradedAssessment) => {
      const nowIso = new Date().toISOString()
      store.update((s) => ({
        ...s,
        currentStage: 'results',
        resumeStage: 'results',
        completedAt: s.completedAt ?? nowIso,
        postTest: {
          ...s.postTest,
          score: result.score,
          total: result.total,
          byObjective: result.byObjective,
          byUnit: result.byUnit,
          completedAt: nowIso,
        },
      }))
    },
    [store],
  )

  switch (session.currentStage) {
    case 'how-to-play':
      return (
        <HowToPlayPage
          onBack={() => goToStage(returnStage)}
          onGoHome={handleGoHome}
          onOpenDossier={() => goToStage('dossier')}
          onProceed={
            returnStage === 'game'
              ? () => goToStage('game')
              : returnStage === 'dossier' || returnStage === 'briefing'
                ? () => goToStage('dossier')
                : handleContinue
          }
          proceedLabel={
            returnStage === 'game'
              ? 'Return to Kitchen'
              : returnStage === 'dossier' || returnStage === 'briefing'
                ? 'Return to Company Dossier'
                : session.resumeStage === 'results'
                  ? 'View Results'
                  : 'Continue to Session'
          }
        />
      )

    case 'briefing':
    case 'dossier': {
      const isPostPreTestBriefing =
        (session.resumeStage === 'dossier' || session.resumeStage === 'briefing') &&
        returnStage !== 'game' &&
        returnStage !== 'results'

      return (
        <CompanyDossierPage
          onBack={() =>
            goToStage(returnStage === 'dossier' || returnStage === 'briefing' ? 'menu' : returnStage)
          }
          onGoHome={handleGoHome}
          onOpenHowToPlay={() => openInfoStage('how-to-play', 'dossier')}
          onProceed={
            returnStage === 'game'
              ? () => goToStage('game')
              : isPostPreTestBriefing
                ? handleEnterKitchen
                : session.resumeStage === 'results'
                  ? () => goToStage('results')
                  : handleContinue
          }
          proceedLabel={
            returnStage === 'game'
              ? 'Return to Kitchen'
              : isPostPreTestBriefing
                ? 'Enter the Kitchen (Start Station 1)'
                : session.resumeStage === 'results'
                  ? 'View Results'
                  : 'Continue to Session'
          }
        />
      )
    }

    case 'pre-test':
      return (
        <AssessmentPage
          kind="pre-test"
          questions={resolveQuestionsByIds(
            session.preTest.questionIds,
            'pre-test',
            session.sessionId,
          )}
          answers={session.preTest.answers}
          onAnswer={handlePreTestAnswer}
          onComplete={handlePreTestComplete}
          onOpenHowToPlay={() => openInfoStage('how-to-play', 'pre-test')}
          onOpenDossier={() => openInfoStage('dossier', 'pre-test')}
          onGoHome={handleGoHome}
        />
      )

    case 'game':
      return (
        <GamePage
          engine={engine}
          completedOrders={session.game.completedOrders}
          showOnboarding={!session.hasCompletedOnboarding}
          onCompleteOnboarding={() =>
            store.update((s) =>
              s.hasCompletedOnboarding ? s : { ...s, hasCompletedOnboarding: true },
            )
          }
          onOrdersComplete={handleOrdersComplete}
          onOpenMenu={handleGoHome}
          onOpenHowToPlay={() => openInfoStage('how-to-play', 'game')}
          onOpenDossier={() => openInfoStage('dossier', 'game')}
          onRestart={handleStartNew}
        />
      )

    case 'post-test':
      return (
        <AssessmentPage
          kind="post-test"
          questions={resolveQuestionsByIds(
            session.postTest.questionIds,
            'post-test',
            // Same questions as the pre-test, so shuffle the options differently.
            `${session.sessionId}:post`,
          )}
          answers={session.postTest.answers}
          onAnswer={handlePostTestAnswer}
          onComplete={handlePostTestComplete}
          onOpenHowToPlay={() => openInfoStage('how-to-play', 'post-test')}
          onOpenDossier={() => openInfoStage('dossier', 'post-test')}
          onGoHome={handleGoHome}
        />
      )

    case 'results':
      return (
        <ResultsPage
          session={session}
          postTestQuestions={resolveQuestionsByIds(
            session.postTest.questionIds,
            'post-test',
            // Same questions as the pre-test, so shuffle the options differently.
            `${session.sessionId}:post`,
          )}
          onOpenHowToPlay={() => openInfoStage('how-to-play', 'results')}
          onOpenDossier={() => openInfoStage('dossier', 'results')}
          onRestart={handleStartNew}
          onBackToMenu={handleGoHome}
        />
      )

    case 'menu':
    default:
      return (
        <MainMenuPage
          session={session}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
          onOpenHowToPlay={() => openInfoStage('how-to-play', 'menu')}
          onOpenDossier={() => openInfoStage('dossier', 'menu')}
        />
      )
  }
}
