import { MotionConfig } from 'motion/react'
import { useMemo } from 'react'
import { GameScreen } from './ui/game'
import { GameEngineContext } from './ui/hooks/useGameEngine'
import { createGameEngine } from './game'
import { UiPreview } from './ui/preview/UiPreview'

/**
 * Temporary entry until the menu/onboarding flow (Mert) lands.
 * `?ui-kit` shows the design system preview.
 */
function App() {
  const engine = useMemo(() => createGameEngine(), [])
  if (new URLSearchParams(window.location.search).has('ui-kit')) return <UiPreview />
  return (
    <MotionConfig reducedMotion="user">
      <GameEngineContext.Provider value={engine}>
        <GameScreen />
      </GameEngineContext.Provider>
    </MotionConfig>
  )
}

export default App
