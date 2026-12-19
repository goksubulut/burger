import { AnimatePresence, motion, type TargetAndTransition } from 'motion/react'
import { characters } from '../assets'
import { Panel } from '../components'
import type { CustomerExpression, CustomerState } from '../../types/game'
import { SpeechBubble } from './dialogue/SpeechBubble'
import { customerPortrait } from './expressions'
import styles from './CustomerPanel.module.css'

export interface CustomerPanelProps {
  customer: CustomerState
  /** Shown when the engine has no line yet. */
  fallbackLine?: string
  /** The line is already on the stage: show a quiet "waiting for you" bubble instead of repeating it. */
  listening?: boolean
  /** Compact top-aligned sizing (no forced full-height stretch) for modal layouts. */
  compact?: boolean
  /** Station-specific portrait (e.g. the kitchen customer looking skeptical) instead of the default set. */
  portraitSrc?: string
}

/** A small body-language beat for each expression, played when the portrait changes. */
const reaction: Record<CustomerExpression, TargetAndTransition> = {
  neutral: { y: 0, rotate: 0, scale: 1 },
  confused: { rotate: [0, -3, 2, 0], transition: { duration: 0.9, ease: 'easeInOut' } },
  skeptical: { x: [0, 6, 4], rotate: [0, 3, 2], transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
  happy: {
    y: [0, -14, 0, -5, 0],
    transition: { duration: 0.75, times: [0, 0.3, 0.55, 0.75, 1], ease: 'easeOut' },
  },
  disappointed: { y: [0, 6, 5], scale: [1, 0.98, 0.985], transition: { duration: 0.8, ease: 'easeOut' } },
}

export function CustomerPanel({
  customer,
  fallbackLine,
  listening = false,
  compact = false,
  portraitSrc,
}: CustomerPanelProps) {
  const mood = customerPortrait[customer.expression]
  const line = customer.line ?? fallbackLine
  return (
    <Panel
      eyebrow="Customer"
      tone="plum"
      as="aside"
      aria-label="Customer"
      style={compact ? undefined : { height: '100%' }}
    >
      <figure className={compact ? `${styles.figure} ${styles.compactFigure}` : styles.figure}>
        <div className={styles.stage}>
          <AnimatePresence initial={false}>
            <motion.img
              key={portraitSrc ?? mood}
              src={portraitSrc ?? characters[`customer_${mood}`]}
              alt={`Customer looks ${customer.expression}`}
              className={styles.portrait}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1, ...reaction[customer.expression] }}
              exit={{ opacity: 0, transition: { duration: 0.25 } }}
              transition={{ opacity: { duration: 0.3 } }}
            />
          </AnimatePresence>
        </div>
        {listening ? (
          <figcaption className={styles.caption}>
            <SpeechBubble key="listening" tone="customer" tail="top" className={styles.listening}>
              <span className="tk-visually-hidden">The customer is waiting for your answer.</span>
              <span className={styles.dots} aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    animate={{ y: [0, -4, 0], opacity: [0.35, 1, 0.35] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.16, ease: 'easeInOut' }}
                  />
                ))}
              </span>
            </SpeechBubble>
          </figcaption>
        ) : (
          line && (
            <figcaption className={styles.caption} aria-live="polite">
              <SpeechBubble key={line} tone="customer" tail="top">
                {`“${line}”`}
              </SpeechBubble>
            </figcaption>
          )
        )}
      </figure>
    </Panel>
  )
}
