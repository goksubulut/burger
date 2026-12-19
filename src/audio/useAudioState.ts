import { useSyncExternalStore } from 'react'
import { audioController, type AudioState } from './cozyMusic'

/** Subscribes a React component to the global cozy music controller state. */
export function useAudioState(): AudioState {
  return useSyncExternalStore(audioController.subscribe, audioController.getState)
}
