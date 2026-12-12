import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Panel } from '../components'
import type { GamePhase } from '../../types/game'

const copy: Record<GamePhase, { eyebrow: string; title: string; subtitle: string }> = {
  classify: {
    eyebrow: 'Your cooking station',
    title: 'Sort the evidence',
    subtitle: 'Drag each evidence card to the area that matches it.',
  },
  rate: {
    eyebrow: 'Rate the goal',
    title: 'How well is the goal achieved?',
    subtitle: 'Choose one rating based on the quality of your evidence.',
  },
  defend: {
    eyebrow: 'Customer objection',
    title: 'Defend your decision',
    subtitle: 'Pick the record and the reasoning that answer the claim.',
  },
  feedback: {
    eyebrow: 'Expert feedback',
    title: 'Review your order',
    subtitle: 'Compare your decisions with the expert’s and read why.',
  },
  completed: {
    eyebrow: 'Service complete',
    title: 'All orders are out',
    subtitle: 'Head to the results to see how you did.',
  },
}

export interface PhaseStageProps {
  phase: GamePhase
  children: ReactNode
}

/** Center panel; its content changes with the game phase. */
export function PhaseStage({ phase, children }: PhaseStageProps) {
  const c = copy[phase]
  return (
    <Panel
      eyebrow={<Swap id={phase}>{c.eyebrow}</Swap>}
      title={<Swap id={phase}>{c.title}</Swap>}
      tone="red"
      padding="lg"
      aria-live="polite"
      style={{ height: '100%' }}
    >
      <p style={{ marginTop: 'calc(var(--tk-space-3) * -1)', color: 'var(--tk-ink-soft)' }}>
        <Swap id={phase}>{c.subtitle}</Swap>
      </p>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={phase}
          style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
          initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{
            opacity: 0,
            y: -12,
            filter: 'blur(6px)',
            transition: { duration: 0.22, ease: [0.4, 0, 1, 1] },
          }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </Panel>
  )
}

/** Text that slides up into place when the step changes. */
function Swap({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span style={{ display: 'inline-grid', overflow: 'hidden', verticalAlign: 'bottom' }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={id}
          style={{ gridArea: '1 / 1' }}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
