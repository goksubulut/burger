import { MotionConfig } from 'motion/react'
import { useMemo } from 'react'
import { orders } from './data/content'
import { GameScreen } from './ui/game'
import { GameEngineContext } from './ui/hooks/useGameEngine'
import { createMockEngine } from './ui/mocks/mockEngine'
import { UiPreview } from './ui/preview/UiPreview'

/**
 * Temporary entry until the menu/onboarding flow (Mert) and the real engine (Zeynep) land.
 * `?ui-kit` shows the design system preview.
 */
function App() {
  const engine = useMemo(() => createMockEngine(orders.length ? orders : undefined), [])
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
