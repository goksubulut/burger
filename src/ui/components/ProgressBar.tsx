import styles from './ProgressBar.module.css'

export interface ProgressBarProps {
  value: number
  max: number
  /** Accessible name, e.g. "Order progress". */
  label: string
  showValue?: boolean
  tone?: 'accent' | 'green' | 'mustard'
}

export function ProgressBar({ value, max, label, showValue = false, tone = 'accent' }: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), max)
  const pct = max > 0 ? (clamped / max) * 100 : 0
  return (
    <div className={styles.wrap}>
      <div
        className={`${styles.track} ${styles[tone]}`}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={clamped}
      >
        <div className={styles.fill} style={{ width: `${pct}%` }} />
      </div>
      {showValue && (
        <span className={styles.value} aria-hidden="true">
          {clamped}/{max}
        </span>
      )}
    </div>
  )
}

export interface StepProgressProps {
  /** 1-based current step. */
  current: number
  total: number
  /** Steps before `current` are complete. */
  label: string
}

/** Numbered steps, e.g. orders 1–6. */
export function StepProgress({ current, total, label }: StepProgressProps) {
  return (
    <ol className={styles.steps} aria-label={label}>
      {Array.from({ length: total }, (_, i) => {
        const n = i + 1
        const state = n < current ? 'done' : n === current ? 'current' : 'todo'
        return (
          <li
            key={n}
            className={`${styles.step} ${styles[state]}`}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="tk-visually-hidden">
              {state === 'done' ? 'Completed: ' : state === 'current' ? 'Current: ' : ''}
            </span>
            {n}
          </li>
        )
      })}
    </ol>
  )
}
