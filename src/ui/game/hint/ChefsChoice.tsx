import { AnimatePresence, motion } from 'motion/react'
import { Button, Icon } from '../../components'
import type { HintState } from '../../../types/game'
import styles from './hint.module.css'

export interface ChefsChoiceProps {
  hints: HintState
  /** Hints can be asked for in this phase. */
  enabled: boolean
  onAsk: () => void
  /** Reopens the last hint, when there is one for this order. */
  onShowLast?: () => void
}

/** Chef's Choice: limited hints, shown as pips that are spent one by one. */
export function ChefsChoice({ hints, enabled, onAsk, onShowLast }: ChefsChoiceProps) {
  const { remaining, total, current } = hints
  const canAsk = enabled && remaining > 0
  const note = remaining === 0 ? 'No hints left' : !enabled ? 'Hints rest during feedback' : null

  return (
    <div className={styles.slot}>
      <section className={styles.card} aria-label="Chef’s Choice" data-empty={remaining === 0 || undefined}>
        <div className={styles.hat}>
          <motion.span
            key={remaining}
            initial={{ rotate: -14, y: -3 }}
            animate={{ rotate: 0, y: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 9 }}
            style={{ display: 'grid' }}
          >
            <Icon name="chef_hat" size={34} />
          </motion.span>
        </div>

        <div className={styles.copy}>
          <p className={styles.title}>Chef’s Choice</p>
          <div className={styles.meta}>
            <span className={styles.pips} aria-hidden="true">
              {Array.from({ length: total }, (_, i) => {
                const spent = i >= remaining
                return (
                  <span key={i} className={styles.pipSlot}>
                    <AnimatePresence initial={false}>
                      {!spent && (
                        <motion.span
                          className={styles.pip}
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: [1, 1.7, 0], opacity: [1, 1, 0], y: -10, transition: { duration: 0.5 } }}
                        />
                      )}
                    </AnimatePresence>
                  </span>
                )
              })}
            </span>
            <span>
              {remaining} of {total} hints left
            </span>
          </div>
          {note && <p className={styles.note}>{note}</p>}
          {!note && current && onShowLast && (
            <button type="button" className={styles.again} onClick={onShowLast}>
              Read the hint again
            </button>
          )}
        </div>

        <Button variant="hint" size="sm" onClick={onAsk} disabled={!canAsk}>
          Ask
        </Button>
      </section>
    </div>
  )
}
