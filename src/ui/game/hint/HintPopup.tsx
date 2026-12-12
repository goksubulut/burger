import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { characters } from '../../assets'
import { SpeechBubble } from '../dialogue/SpeechBubble'
import styles from './hint.module.css'

export interface HintPopupProps {
  hint?: string
  open: boolean
  onClose: () => void
}

/**
 * The chef steps in over the customer with a short hint. The hint text comes from the
 * engine as is; the UI never builds or reveals an answer here.
 */
export function HintPopup({ hint, open, onClose }: HintPopupProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    // Return focus to whatever opened the hint (the Ask button) when it closes.
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && hint && (
        <motion.div
          className={styles.popup}
          role="dialog"
          aria-label="Chef’s hint"
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98, transition: { duration: 0.2 } }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        >
          <motion.div
            className={styles.glow}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          />
          <div className={styles.popupHead}>
            <p className={styles.popupEyebrow}>Chef’s Choice</p>
            <button ref={closeRef} type="button" className={styles.close} aria-label="Close hint" onClick={onClose}>
              ×
            </button>
          </div>
          <motion.img
            src={characters.chef_thoughtful}
            alt=""
            className={styles.chefArt}
            initial={{ y: 40, opacity: 0, rotate: -4 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.08 }}
          />
          <SpeechBubble tone="chef" tail="top" delay={0.25} className={styles.hintBubble}>
            {hint}
          </SpeechBubble>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
