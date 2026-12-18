import { Icon } from '../ui/components'
import styles from './JourneyBar.module.css'

export type JourneyStepId = 'briefing' | 'stations' | 'post-test' | 'results'

export interface JourneyBarProps {
  activeStep: JourneyStepId
  /** Optional live station counter shown inside step 2 during gameplay. */
  stationProgress?: { current: number; total: number }
  /** Compact density when embedded above the GameHud. */
  compact?: boolean
}

const JOURNEY_STEPS: readonly { id: JourneyStepId; label: string }[] = [
  { id: 'briefing', label: 'Shift Briefing & Pre-test' },
  { id: 'stations', label: '6 Kitchen Stations (1–6)' },
  { id: 'post-test', label: 'Post-test' },
  { id: 'results', label: 'Results & Certificate' },
]

/** Always-visible top journey indicator showing where the learner is in the 4-stage learning loop. */
export function JourneyBar({ activeStep, stationProgress, compact = false }: JourneyBarProps) {
  const activeIndex = JOURNEY_STEPS.findIndex((step) => step.id === activeStep)

  return (
    <nav
      className={compact ? `${styles.bar} ${styles.compact}` : styles.bar}
      aria-label="Learning journey"
    >
      <ol className={styles.list}>
        {JOURNEY_STEPS.map((step, index) => {
          const isCompleted = index < activeIndex
          const isActive = index === activeIndex
          const status = isCompleted ? 'completed' : isActive ? 'active' : 'upcoming'
          const label =
            step.id === 'stations' && stationProgress
              ? `6 Kitchen Stations (${stationProgress.current}/${stationProgress.total})`
              : step.label

          return (
            <li
              key={step.id}
              className={styles.step}
              data-status={status}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className={styles.marker} aria-hidden="true">
                {isCompleted ? <Icon name="correct" size={12} /> : index + 1}
              </span>
              <span className={styles.label}>{label}</span>
              {index < JOURNEY_STEPS.length - 1 && (
                <span className={styles.arrow} aria-hidden="true">
                  →
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
