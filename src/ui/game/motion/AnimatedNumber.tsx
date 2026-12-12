import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import styles from './motion.module.css'

/** A number that counts to its new value, pops, and shows a short "+n" when it grows. */
export function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const reduce = useReducedMotion()
  const mv = useMotionValue(value)
  const shown = useTransform(mv, (v) => Math.round(v))
  const prev = useRef(value)
  const [gain, setGain] = useState<{ id: number; amount: number } | null>(null)

  useEffect(() => {
    const diff = value - prev.current
    prev.current = value
    if (diff === 0) return
    if (diff > 0) setGain({ id: Date.now(), amount: diff })
    if (reduce) {
      mv.set(value)
      return
    }
    const controls = animate(mv, value, { duration: 0.9, ease: [0.22, 1, 0.36, 1] })
    return () => controls.stop()
  }, [value, mv, reduce])

  return (
    <span className={[styles.number, className].filter(Boolean).join(' ')}>
      <motion.span
        key={value}
        initial={{ scale: 1 }}
        animate={{ scale: [1, 1.35, 1] }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        style={{ display: 'inline-block' }}
      >
        {shown}
      </motion.span>
      <AnimatePresence>
        {gain && (
          <motion.span
            key={gain.id}
            className={styles.gain}
            aria-hidden="true"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: [0, 1, 1, 0], y: -18 }}
            transition={{ duration: 1.4, times: [0, 0.15, 0.7, 1], ease: 'easeOut' }}
            onAnimationComplete={() => setGain(null)}
          >
            +{gain.amount}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
