import { useEffect, useState } from 'react'
import type { GameEngine } from '../types/engine'
import type { GamePhase } from '../types/game'
import { Badge, Button, Icon, Modal } from '../ui/components'
import { GameScreen } from '../ui/game'
import { GameEngineContext, useGameState } from '../ui/hooks/useGameEngine'
import { ChefOnboardingModal } from './ChefOnboardingModal'
import styles from './GamePage.module.css'

export interface GamePageProps {
  engine: GameEngine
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
    'Chef’s tip: Drag cards onto a station, or tap a card and press 1 (Burger), 2 (Grill), 3 (Discard). Tap Read full anytime.',
  rate:
    'Chef’s tip: Look at your supporting vs. insufficient balance, then pick the goal rating that matches the evidence.',
  defend:
    'Chef’s tip: Counter the customer’s misconception by picking 1 concrete record and 1 matching reason.',
  feedback:
    'Chef’s tip: Expand any row to read the TMMi v2.0 rationale, then hit Next Order when ready.',
}

function GameStageBridge({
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

  useEffect(() => {
    if (state.phase === 'completed') {
      onOrdersComplete()
    }
  }, [state.phase, onOrdersComplete])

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

  return (
    <div className={styles.wrap}>
      {coachTip && (
        <div className={styles.coachWrap}>
          <div className={styles.coachBar} role="note" aria-label="Order 1 coach tip">
            <div className={styles.coachLead}>
              <Icon name="chef_hat" size="sm" />
              <p className={styles.coachText}>{coachTip}</p>
            </div>
            <button
              type="button"
              className={styles.coachDismiss}
              aria-label="Dismiss tip"
              onClick={() => setCoachDismissed(true)}
            >
              ×
            </button>
          </div>
        </div>
      )}

      <GameScreen onOpenSettings={() => setSettingsOpen(true)} />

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

/** Wraps Göksu's GameScreen with persistence handoff, interactive onboarding, Order 1 coach tip, and Settings modal. */
export function GamePage({
  engine,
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
