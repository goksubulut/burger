import { motion } from 'motion/react'
import { useId } from 'react'
import type { Classification, GoalRating, RatingOption } from '../../../types/game'
import { Gauge } from './Gauge'
import styles from './RatingPanel.module.css'

export interface RatingPanelProps {
  options: RatingOption[]
  value?: GoalRating
  onChange: (value: GoalRating) => void
  /** How many cards the player put in each area, as a reminder while rating. */
  counts: Record<Classification, number>
}

const summary: { zone: Classification; label: string }[] = [
  { zone: 'burger', label: 'supporting' },
  { zone: 'grill', label: 'insufficient' },
  { zone: 'trash', label: 'irrelevant' },
]

const TAMAR_SCALE_META: Record<
  GoalRating,
  { code: 'N' | 'P' | 'L' | 'F'; band: string; doneness: string }
> = {
  'not-achieved': { code: 'N', band: '0–15%', doneness: 'Raw / Missing' },
  'partially-achieved': { code: 'P', band: '>15–50%', doneness: 'Half-Cooked' },
  'largely-achieved': { code: 'L', band: '>50–85%', doneness: 'Nearly Plated' },
  'fully-achieved': { code: 'F', band: '>85–100%', doneness: 'Chef’s Standard' },
}

/** Goal rating step: one choice from the TAMAR N/P/L/F scale, mirrored by an animated dial. */
export function RatingPanel({ options, value, onChange, counts }: RatingPanelProps) {
  const name = useId()
  const index = options.findIndex((o) => o.value === value)

  return (
    <div className={styles.panel}>
      <div className={styles.side}>
        <Gauge steps={options.length} value={index} label={options[index]?.label} />
        <ul className={styles.summary} aria-label="Your classification">
          {summary.map((s) => (
            <li key={s.zone} data-zone={s.zone}>
              <span className={styles.count}>{counts[s.zone]}</span> {s.label}
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.scaleCol}>
        <fieldset className={styles.options}>
          <legend className="tk-visually-hidden">Goal rating</legend>
          {options.map((option, i) => {
            const checked = option.value === value
            const id = `${name}-${option.value}`
            const tamar = TAMAR_SCALE_META[option.value]
            return (
              <motion.label
                key={option.value}
                htmlFor={id}
                className={styles.option}
                data-checked={checked || undefined}
                data-tamar={tamar.code}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ x: 3 }}
                transition={{ duration: 0.45, delay: 0.08 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                <input
                  id={id}
                  type="radio"
                  name={name}
                  value={option.value}
                  checked={checked}
                  onChange={() => onChange(option.value)}
                  className={styles.radio}
                  aria-describedby={`${id}-desc`}
                />
                {checked && (
                  <motion.span
                    layoutId={`${name}-highlight`}
                    className={styles.highlight}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className={styles.tamarBadge} aria-hidden="true">
                  {tamar.code}
                </span>
                <span className={styles.steps} aria-hidden="true">
                  {options.map((_, s) => (
                    <span key={s} data-on={s <= i || undefined} />
                  ))}
                </span>
                <span className={styles.text}>
                  <span className={styles.labelRow}>
                    <span className={styles.label}>{option.label}</span>
                    <span className={styles.bandPill}>{tamar.band}</span>
                    <span className={styles.donenessCue}>· {tamar.doneness}</span>
                  </span>
                  <span id={`${id}-desc`} className={styles.description}>
                    {option.description}
                  </span>
                </span>
                <span className={styles.mark} aria-hidden="true">
                  <svg viewBox="0 0 20 20">
                    <motion.path
                      d="M5 10.5 L8.6 14 L15 6.5"
                      initial={false}
                      animate={{ pathLength: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
                      transition={{ duration: 0.3, ease: 'easeOut', delay: checked ? 0.08 : 0 }}
                    />
                  </svg>
                </span>
              </motion.label>
            )
          })}
        </fieldset>
        <p className={styles.helperNote}>
          Percentages reflect evidence-backed practice consistency—not test pass rates.
        </p>
      </div>
    </div>
  )
}
