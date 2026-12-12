import { AnimatePresence, motion } from 'motion/react'
import styles from './RatingPanel.module.css'

const CX = 100
const CY = 100
const OUTER = 86
const INNER = 66
const SPAN = 180
const GAP = 3

/** Point on a circle; angle 0 points up, positive turns clockwise. */
function xy(angle: number, r: number): [number, number] {
  const rad = (angle * Math.PI) / 180
  return [CX + r * Math.sin(rad), CY - r * Math.cos(rad)]
}

function at(angle: number, r: number) {
  const [x, y] = xy(angle, r)
  return `${x.toFixed(2)} ${y.toFixed(2)}`
}

function segment(a1: number, a2: number) {
  return `M ${at(a1, OUTER)} A ${OUTER} ${OUTER} 0 0 1 ${at(a2, OUTER)} L ${at(a2, INNER)} A ${INNER} ${INNER} 0 0 0 ${at(a1, INNER)} Z`
}

export interface GaugeProps {
  /** Number of steps on the scale. */
  steps: number
  /** Selected step, or -1 when nothing is chosen yet. */
  value: number
  label?: string
}

/**
 * A quiet dial that follows the chosen rating. The needle swings on a spring and the
 * arc fills step by step. It only mirrors the player's choice and says nothing about the answer.
 */
export function Gauge({ steps, value, label }: GaugeProps) {
  const width = SPAN / steps
  const start = -SPAN / 2
  const needle = value < 0 ? start - 8 : start + (value + 0.5) * width

  return (
    <div className={styles.gauge} aria-hidden="true">
      <svg viewBox="0 0 200 116" className={styles.dial}>
        {Array.from({ length: steps }, (_, i) => {
          const a1 = start + i * width + GAP / 2
          const a2 = start + (i + 1) * width - GAP / 2
          const lit = i <= value
          return (
            <g key={i}>
              <path d={segment(a1, a2)} className={styles.track} />
              <motion.path
                d={segment(a1, a2)}
                className={styles.fill}
                data-step={i}
                initial={false}
                animate={{ opacity: lit ? 1 : 0 }}
                transition={{
                  duration: 0.32,
                  ease: [0.22, 1, 0.36, 1],
                  delay: lit ? i * 0.07 : (steps - i) * 0.03,
                }}
              />
            </g>
          )
        })}

        {Array.from({ length: steps * 4 + 1 }, (_, i) => {
          const a = start + (i * SPAN) / (steps * 4)
          const major = i % 4 === 0
          const [x1, y1] = xy(a, INNER - 5)
          const [x2, y2] = xy(a, INNER - (major ? 12 : 8))
          return (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={major ? styles.tickMajor : styles.tick} />
          )
        })}

        <motion.g
          initial={false}
          animate={{ rotate: needle, opacity: value < 0 ? 0.35 : 1 }}
          transition={{ rotate: { type: 'spring', stiffness: 160, damping: 11, mass: 0.9 }, opacity: { duration: 0.3 } }}
        >
          {/* Invisible circle centred on the hub keeps the rotation origin on the pivot. */}
          <circle cx={CX} cy={CY} r={OUTER} fill="none" stroke="none" />
          <path d={`M ${CX - 3.2} ${CY} L ${CX} ${CY - (OUTER - 4)} L ${CX + 3.2} ${CY} Z`} className={styles.needle} />
        </motion.g>
        <circle cx={CX} cy={CY} r={8} className={styles.hub} />
        <circle cx={CX} cy={CY} r={3} className={styles.hubDot} />
      </svg>

      <div className={styles.readout}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={label ?? 'none'}
            className={label ? styles.readoutValue : styles.readoutEmpty}
            initial={{ y: 10, opacity: 0, filter: 'blur(4px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: -10, opacity: 0, filter: 'blur(4px)' }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {label ?? 'Not rated yet'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}
