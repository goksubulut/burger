import { createContext, useContext, useSyncExternalStore } from 'react'
import type { GameEngine } from '../../types/engine'
import type { GameState } from '../../types/game'

export const GameEngineContext = createContext<GameEngine | null>(null)

export function useGameEngine(): GameEngine {
  const engine = useContext(GameEngineContext)
  if (!engine) throw new Error('useGameEngine must be used inside <GameEngineContext.Provider>')
  return engine
}

/** Current game state; re-renders when the engine emits. */
export function useGameState(): GameState {
  const engine = useGameEngine()
  return useSyncExternalStore(engine.subscribe, engine.getState)
}
