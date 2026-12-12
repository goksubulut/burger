import { useEffect, useState } from 'react'
import type { GameEngine } from '../types/engine'
import { Badge, Button, Icon, Modal } from '../ui/components'
import { GameScreen } from '../ui/game'
import { GameEngineContext, useGameState } from '../ui/hooks/useGameEngine'
import styles from './GamePage.module.css'

export interface GamePageProps {
  engine: GameEngine
  onOrdersComplete: () => void
  onOpenMenu: () => void
  onOpenHowToPlay: () => void
  onOpenDossier: () => void
  onRestart?: () => void
}

function GameStageBridge({
  onOrdersComplete,
  onOpenMenu,
  onOpenHowToPlay,
  onOpenDossier,
  onRestart,
}: Omit<GamePageProps, 'engine'>) {
  const state = useGameState()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [confirmRestart, setConfirmRestart] = useState(false)

  useEffect(() => {
    if (state.phase === 'completed') {
      onOrdersComplete()
    }
  }, [state.phase, onOrdersComplete])

  const closeSettings = () => {
    setSettingsOpen(false)
    setConfirmRestart(false)
  }

  return (
    <div className={styles.wrap}>
      <GameScreen onOpenSettings={() => setSettingsOpen(true)} />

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

/** Wraps Göksu's GameScreen with persistence handoff and a working Settings modal. */
export function GamePage({
  engine,
  onOrdersComplete,
  onOpenMenu,
  onOpenHowToPlay,
  onOpenDossier,
  onRestart,
}: GamePageProps) {
  return (
    <GameEngineContext.Provider value={engine}>
      <GameStageBridge
        onOrdersComplete={onOrdersComplete}
        onOpenMenu={onOpenMenu}
        onOpenHowToPlay={onOpenHowToPlay}
        onOpenDossier={onOpenDossier}
        onRestart={onRestart}
      />
    </GameEngineContext.Provider>
  )
}
