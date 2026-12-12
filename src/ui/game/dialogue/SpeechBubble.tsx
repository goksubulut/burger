import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import styles from './dialogue.module.css'

export interface SpeechBubbleProps {
  /** Plain text is revealed word by word; any other content is shown as is. */
  children: ReactNode
  tone?: 'customer' | 'chef'
  /** Where the tail points. */
  tail?: 'top' | 'left' | 'right'
  className?: string
  /** Delay before the words start to appear, in seconds. */
  delay?: number
}

/**
 * Speech bubble that pops in on a spring and reveals its line word by word.
 * Screen readers get the full sentence at once; the animated words are hidden from them.
 */
export function SpeechBubble({ children, tone = 'customer', tail = 'top', className, delay = 0 }: SpeechBubbleProps) {
  const text = typeof children === 'string' ? children : null
  return (
    <motion.div
      className={[styles.bubble, className].filter(Boolean).join(' ')}
      data-tone={tone}
      data-tail={tail}
      initial={{ opacity: 0, scale: 0.86, y: 6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ default: { type: 'spring', stiffness: 420, damping: 26, delay }, opacity: { duration: 0.18, delay } }}
      style={{ transformOrigin: tail === 'left' ? '0% 50%' : tail === 'right' ? '100% 50%' : '50% 0%' }}
    >
      {text === null ? (
        children
      ) : (
        <>
          <span className="tk-visually-hidden">{text}</span>
          <span aria-hidden="true">
            {text.split(/(\s+)/).map((word, i) =>
              /^\s+$/.test(word) ? (
                word
              ) : (
                <motion.span
                  key={i}
                  className={styles.word}
                  initial={{ opacity: 0, y: 5, filter: 'blur(3px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 0.28, delay: delay + 0.12 + i * 0.022, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
              ),
            )}
          </span>
        </>
      )}
    </motion.div>
  )
}
