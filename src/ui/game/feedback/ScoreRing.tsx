import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect } from 'react'
import styles from './feedback.module.css'

export interface ScoreRingProps {
  earned: number
  max: number
  /** Seconds to wait before the ring starts to fill. */
  delay?: number
}

const R = 30
const C = 2 * Math.PI * R

/** Order score as a ring that draws itself while the number counts up. */
export function ScoreRing({ earned, max, delay = 0 }: ScoreRingProps) {
  const reduce = useReducedMotion()
  const progress = useMotionValue(reduce ? earned : 0)
  const shown = useTransform(progress, (v) => Math.round(v))
  const dash = useTransform(progress, (v) => C * (1 - (max > 0 ? v / max : 0)))

  useEffect(() => {
    if (reduce) {
      progress.set(earned)
      return
    }
    const controls = animate(progress, earned, { duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] })
    return () => controls.stop()
  }, [earned, delay, progress, reduce])

  return (
    <div className={styles.ring} role="img" aria-label={`Order score: ${earned} of ${max}`}>
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <circle cx="36" cy="36" r={R} className={styles.ringTrack} />
        <motion.circle
          cx="36"
          cy="36"
          r={R}
          className={styles.ringFill}
          strokeDasharray={C}
          style={{ strokeDashoffset: dash }}
          transform="rotate(-90 36 36)"
        />
      </svg>
      <span className={styles.ringValue} aria-hidden="true">
        <motion.span>{shown}</motion.span>
        <span className={styles.ringMax}>/{max}</span>
      </span>
    </div>
  )
}
