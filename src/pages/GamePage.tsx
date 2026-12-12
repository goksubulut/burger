import { useEffect } from 'react'
import type { GameEngine } from '../types/engine'
import { Button, Icon } from '../ui/components'
import { GameScreen } from '../ui/game'
import { GameEngineContext, useGameState } from '../ui/hooks/useGameEngine'
import styles from './GamePage.module.css'

export interface GamePageProps {
  engine: GameEngine
  onOrdersComplete: () => void
  onOpenMenu: () => void
  onOpenHowToPlay: () => void
  onOpenDossier: () => void
}

function CompletionWatcher({ onOrdersComplete }: { onOrdersComplete: () => void }) {
  const state = useGameState()

  useEffect(() => {
    if (state.phase === 'completed') {
      onOrdersComplete()
    }
  }, [state.phase, onOrdersComplete])

  return null
}

/** Wraps Göksu's GameScreen with persistence handoff and non-intrusive menu/guide shortcuts. */
export function GamePage({
  engine,
  onOrdersComplete,
  onOpenMenu,
  onOpenHowToPlay,
  onOpenDossier,
}: GamePageProps) {
  return (
    <GameEngineContext.Provider value={engine}>
      <div className={styles.wrap}>
        <CompletionWatcher onOrdersComplete={onOrdersComplete} />
        <GameScreen />

        <nav className={styles.utilityBar} aria-label="Session shortcuts">
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<Icon name="home" size={16} />}
            onClick={onOpenMenu}
          >
            Menu
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<Icon name="help" size={16} />}
            onClick={onOpenHowToPlay}
          >
            Guide
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leadingIcon={<Icon name="recipe" size={16} />}
            onClick={onOpenDossier}
          >
            Dossier
          </Button>
        </nav>
      </div>
    </GameEngineContext.Provider>
  )
}
