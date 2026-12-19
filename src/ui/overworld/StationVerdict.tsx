import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { streakArt } from '../game/stationTheme'
import styles from './StationVerdict.module.css'

export interface StationVerdictProps {
  /** Customer portrait after hearing the defence (convinced or unimpressed). */
  portrait?: string
  line?: string
  convinced: boolean
  /** Consecutive perfect orders (rating band and defence both right), this one included; 0 if this one wasn't. */
  streak: number
}

/**
 * Top of the feedback step: the station's customer reacts to the defence, and a perfect order
 * (exact TAMAR band + winning defence) sets off a flambé that grows with the streak.
 * Correctness is only shown here, after the order is submitted.
 */
export function StationVerdict({ portrait, line, convinced, streak }: StationVerdictProps) {
  const [flambe, setFlambe] = useState(streak > 0)
  useEffect(() => {
    if (!flambe) return
    const id = window.setTimeout(() => setFlambe(false), 1800)
    return () => window.clearTimeout(id)
  }, [flambe])
  const frame = streakArt[Math.min(streak, 3) - 1]

  return (
    <div className={styles.strip} data-convinced={convinced || undefined}>
      {portrait && (
        <motion.img
          src={portrait}
          alt={convinced ? 'Customer is convinced' : 'Customer is not convinced'}
          className={styles.portrait}
          initial={{ y: 16, opacity: 0 }}
          animate={convinced ? { y: [16, -8, 0], opacity: 1 } : { y: [16, 4], opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        />
      )}
      {line && <p className={styles.line}>“{line}”</p>}

      {streak > 0 && (
        <span className={styles.streakBadge}>
          Flambé{streak > 1 ? ` ×${streak}` : ''}
          <span className={styles.streakNote}>Perfect order: exact band and a winning defence</span>
        </span>
      )}

      <AnimatePresence>
        {flambe && frame && (
          <motion.span
            className={styles.flambe}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.4 } }}
          >
            <motion.img
              src={frame}
              alt=""
              initial={{ scale: 0.2, y: 40 }}
              animate={{ scale: [0.2, 1.15, 1], y: [40, -6, 0] }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.strong
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18, delay: 0.2 }}
            >
              Flambé!
            </motion.strong>
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  )
}
