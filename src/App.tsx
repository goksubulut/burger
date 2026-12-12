import { MotionConfig } from 'motion/react'
import { LearningFlow } from './pages'
import { UiPreview } from './ui/preview/UiPreview'

/**
 * Root application entry.
 * `?ui-kit` shows Göksu's design system preview.
 */
function App() {
  if (new URLSearchParams(window.location.search).has('ui-kit')) return <UiPreview />
  return (
    <MotionConfig reducedMotion="user">
      <LearningFlow />
    </MotionConfig>
  )
}

export default App
