import { useState } from 'react'
import type { OrderResultSummary } from '../storage'
import type { GameEngine } from '../types/engine'
import type { GamePhase } from '../types/game'
import { Badge, Button, Icon, Modal } from '../ui/components'
import { GameEngineContext, useGameState } from '../ui/hooks/useGameEngine'
import { KitchenOverworld } from '../ui/overworld'
import { ChefOnboardingModal } from './ChefOnboardingModal'
import { JourneyBar } from './JourneyBar'
import styles from './GamePage.module.css'

export interface GamePageProps {
  engine: GameEngine
  completedOrders?: readonly OrderResultSummary[]
  showOnboarding?: boolean
  onCompleteOnboarding?: () => void
  onOrdersComplete: () => void
  onOpenMenu: () => void
  onOpenHowToPlay: () => void
  onOpenDossier: () => void
  onRestart?: () => void
}

const ORDER_1_COACH_TIPS: Partial<Record<GamePhase, string>> = {
  classify:
    'Drag cards onto a station, or tap a card and press 1 (Burger), 2 (Grill), 3 (Discard). Tap Read full anytime.',
  rate:
    'Weigh your strong vs. insufficient evidence, then pick the goal rating that matches the evidence.',
  defend:
    'Counter the customer’s misconception by picking 1 concrete record and 1 matching reason.',
  feedback:
    'Expand any row to read the TMMi v2.0 rationale, then return to the kitchen for the next station.',
}

function GameStageBridge({
  completedOrders = [],
  showOnboarding = false,
  onCompleteOnboarding,
  onOrdersComplete,
  onOpenMenu,
  onOpenHowToPlay,
  onOpenDossier,
  onRestart,
}: Omit<GamePageProps, 'engine'>) {
  const state = useGameState()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmRestart, setConfirmRestart] = useState(false)
  const [onboardingOpen, setOnboardingOpen] = useState(() => Boolean(showOnboarding))
  const [coachDismissed, setCoachDismissed] = useState(false)
  const [quickGuideDismissed, setQuickGuideDismissed] = useState(false)

  const [initialMissionOpen] = useState(
    () =>
      !showOnboarding &&
      state.phase !== 'completed' &&
      (state.phase !== 'classify' || Object.keys(state.decision.classifications).length > 0),
  )

  const closeSettings = () => {
    setSettingsOpen(false)
    setConfirmRestart(false)
  }

  const finishOnboarding = () => {
    setOnboardingOpen(false)
    onCompleteOnboarding?.()
  }

  const coachTip =
    state.order.number === 1 && !coachDismissed && !onboardingOpen
      ? ORDER_1_COACH_TIPS[state.phase]
      : undefined
  const showQuickGuide = state.order.number === 1 && !quickGuideDismissed && !onboardingOpen

  return (
    <div className={styles.wrap}>
      <KitchenOverworld
        completedOrders={completedOrders}
        modalPaused={settingsOpen || onboardingOpen}
        initialMissionOpen={initialMissionOpen}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenDossier={onOpenDossier}
        onServeCustomer={onOrdersComplete}
        topStrip={
          <JourneyBar
            compact
            activeStep="stations"
            stationProgress={{ current: state.order.number, total: state.order.total }}
          />
        }
        quickGuide={
          showQuickGuide ? { onDismiss: () => setQuickGuideDismissed(true) } : undefined
        }
        coachTip={coachTip ? { text: coachTip, onDismiss: () => setCoachDismissed(true) } : undefined}
      />

      <ChefOnboardingModal
        open={onboardingOpen}
        onComplete={finishOnboarding}
        onSkip={finishOnboarding}
      />

      <Modal
        open={settingsOpen}
        onClose={closeSettings}
        eyebrow="Kitchen menu"
        title="Settings & Navigation"
        size="sm"
      >
        <div className={styles.settingsBody}>
          <div className={styles.statusRow}>
            <Badge tone={state.order.unit.toLowerCase() as 'k1' | 'k2' | 'k3'}>
              Order {state.order.number}/{state.order.total}
            </Badge>
            <Badge tone="neutral">Score: {state.score}</Badge>
            <Badge tone="info">
              Hints left: {state.hints.remaining}/{state.hints.total}
            </Badge>
          </div>

          <p className={styles.note}>
            Your progress is saved automatically in this browser. You can review the guide or
            company dossier anytime and return right to this station.
          </p>

          <div className={styles.menuList}>
            <Button
              variant="secondary"
              fullWidth
              leadingIcon={<Icon name="chef_hat" size="sm" />}
              onClick={() => {
                closeSettings()
                setOnboardingOpen(true)
              }}
            >
              Replay Quick Intro
            </Button>
            <Button
              variant="secondary"
              fullWidth
              leadingIcon={<Icon name="help" size="sm" />}
              onClick={() => {
                closeSettings()
                onOpenHowToPlay()
              }}
            >
              How to Play
            </Button>
            <Button
              variant="secondary"
              fullWidth
              leadingIcon={<Icon name="recipe" size="sm" />}
              onClick={() => {
                closeSettings()
                onOpenDossier()
              }}
            >
              Company Dossier
            </Button>
            <Button
              variant="secondary"
              fullWidth
              leadingIcon={<Icon name="home" size="sm" />}
              onClick={() => {
                closeSettings()
                onOpenMenu()
              }}
            >
              Back to Main Menu
            </Button>
            {onRestart && !confirmRestart && (
              <Button
                variant="ghost"
                fullWidth
                leadingIcon={<Icon name="retry" size="sm" />}
                onClick={() => setConfirmRestart(true)}
              >
                Restart Session
              </Button>
            )}
          </div>

          {onRestart && confirmRestart && (
            <div className={styles.confirmBox} role="alert">
              <p>Clear your current saved run and restart from the Pre-test?</p>
              <div className={styles.confirmActions}>
                <Button variant="ghost" size="sm" onClick={() => setConfirmRestart(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    closeSettings()
                    onRestart()
                  }}
                >
                  Confirm Restart
                </Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  )
}

/** Wraps the 2D WASD Kitchen Overworld with persistence handoff, interactive onboarding, and Settings modal. */
export function GamePage({
  engine,
  completedOrders,
  showOnboarding,
  onCompleteOnboarding,
  onOrdersComplete,
  onOpenMenu,
  onOpenHowToPlay,
  onOpenDossier,
  onRestart,
}: GamePageProps) {
  return (
    <GameEngineContext.Provider value={engine}>
      <GameStageBridge
        completedOrders={completedOrders}
        showOnboarding={showOnboarding}
        onCompleteOnboarding={onCompleteOnboarding}
        onOrdersComplete={onOrdersComplete}
        onOpenMenu={onOpenMenu}
        onOpenHowToPlay={onOpenHowToPlay}
        onOpenDossier={onOpenDossier}
        onRestart={onRestart}
      />
    </GameEngineContext.Provider>
  )
}
