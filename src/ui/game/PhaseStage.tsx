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
      eyebrow={c.eyebrow}
      title={c.title}
      tone="red"
      padding="lg"
      aria-live="polite"
      style={{ height: '100%' }}
    >
      <p style={{ marginTop: 'calc(var(--tk-space-3) * -1)', color: 'var(--tk-ink-soft)' }}>{c.subtitle}</p>
      {children}
    </Panel>
  )
}
