import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  createPersistedEngine,
  createSessionStore,
  type LearningStage,
  type SessionStore,
} from '../storage'
import type { GameEngine } from '../types/engine'
import { createMockEngine } from '../ui/mocks/mockEngine'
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
  /** Factory for the underlying GameEngine (defaults to mockEngine until real engine lands). */
  createBaseEngine?: () => GameEngine
}

export function LearningFlow({
  store: providedStore,
  createBaseEngine = () => createMockEngine(),
}: LearningFlowProps) {
  const [store] = useState<SessionStore>(() => providedStore ?? createSessionStore())
  const session = useSyncExternalStore(store.subscribe, store.getSession)
  const [engine, setEngine] = useState<GameEngine>(() =>
    createPersistedEngine(createBaseEngine(), store),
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

  const openInfoStage = useCallback(
    (stage: 'how-to-play' | 'dossier', from: LearningStage) => {
      setReturnStage(from)
      goToStage(stage)
    },
    [goToStage],
  )

  const handleStartNew = useCallback(() => {
    store.reset()
    const freshEngine = createPersistedEngine(createBaseEngine(), store)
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
      store.update((s) => ({
        ...s,
        currentStage: 'game',
        resumeStage: 'game',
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

  const handleOrdersComplete = useCallback(() => {
    const nowIso = new Date().toISOString()
    store.update((s) => {
      if (s.currentStage === 'post-test' || s.currentStage === 'results') return s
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
          onOpenDossier={() => goToStage('dossier')}
          onProceed={returnStage === 'game' ? () => goToStage('game') : handleContinue}
          proceedLabel={returnStage === 'game' ? 'Return to Kitchen' : 'Continue to Session'}
        />
      )

    case 'dossier':
      return (
        <CompanyDossierPage
          onBack={() => goToStage(returnStage)}
          onOpenHowToPlay={() => goToStage('how-to-play')}
          onProceed={returnStage === 'game' ? () => goToStage('game') : handleContinue}
          proceedLabel={returnStage === 'game' ? 'Return to Kitchen' : 'Continue to Session'}
        />
      )

    case 'pre-test':
      return (
        <AssessmentPage
          kind="pre-test"
          questions={resolveQuestionsByIds(session.preTest.questionIds, 'pre-test')}
          answers={session.preTest.answers}
          onAnswer={handlePreTestAnswer}
          onComplete={handlePreTestComplete}
          onGoHome={() => goToStage('menu')}
        />
      )

    case 'game':
      return (
        <GamePage
          engine={engine}
          onOrdersComplete={handleOrdersComplete}
          onOpenMenu={() => goToStage('menu')}
          onOpenHowToPlay={() => openInfoStage('how-to-play', 'game')}
          onOpenDossier={() => openInfoStage('dossier', 'game')}
        />
      )

    case 'post-test':
      return (
        <AssessmentPage
          kind="post-test"
          questions={resolveQuestionsByIds(session.postTest.questionIds, 'post-test')}
          answers={session.postTest.answers}
          onAnswer={handlePostTestAnswer}
          onComplete={handlePostTestComplete}
          onGoHome={() => goToStage('menu')}
        />
      )

    case 'results':
      return (
        <ResultsPage
          session={session}
          postTestQuestions={resolveQuestionsByIds(session.postTest.questionIds, 'post-test')}
          onRestart={handleStartNew}
          onBackToMenu={() => goToStage('menu')}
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
