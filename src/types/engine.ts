import type { Classification, Defense, GameState, GoalRating } from './game'

/**
 * Contract between the UI (Göksu) and the game engine (Zeynep). DRAFT.
 *
 * The UI only reads `getState()` and calls these commands. All rules
 * (validation, scoring, hints, customer expression) live in the engine.
 * Invalid commands (wrong phase, unknown id) are ignored by the engine.
 */
export interface GameEngine {
  getState(): GameState
  /** Returns an unsubscribe function. Works with React's useSyncExternalStore. */
  subscribe(listener: () => void): () => void

  // classify phase
  classify(evidenceId: string, classification: Classification): void
  unclassify(evidenceId: string): void
  selectMissingInfo(evidenceId: string, optionId: string): void
  confirmClassification(): void

  // rate phase
  submitRating(rating: GoalRating): void

  // defend phase
  submitDefense(defense: Defense): void

  // any phase before feedback
  requestHint(): void

  // feedback phase
  nextOrder(): void
}
