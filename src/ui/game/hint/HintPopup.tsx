import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { characters } from '../../assets'
import { Button } from '../../components'
import { SpeechBubble } from '../dialogue/SpeechBubble'
import styles from './hint.module.css'

export interface HintPopupProps {
  hint?: string
  open: boolean
  onClose: () => void
}

/**
 * Centered Chef's Choice hint dialog with backdrop scrim. The hint text comes from
 * the engine as is; the UI never builds or reveals an answer here.
 */
export function HintPopup({ hint, open, onClose }: HintPopupProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    // Return focus to whatever opened the hint (the Ask button) when it closes.
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      // aria-modal: keep Tab inside the hint until it is closed.
      if (e.key === 'Tab' && dialogRef.current) {
        const items = [...dialogRef.current.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])')]
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        const inside = dialogRef.current.contains(document.activeElement)
        if (e.shiftKey && (document.activeElement === first || !inside)) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
          e.preventDefault()
          first.focus()
        }
      }
    }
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
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose()
          }}
        >
          <motion.div
            ref={dialogRef}
            className={styles.popup}
            role="dialog"
            aria-modal="true"
            aria-label="Chef’s hint"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97, transition: { duration: 0.18 } }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          >
            <div className={styles.popupHead}>
              <p className={styles.popupEyebrow}>Chef’s Choice</p>
              <button
                ref={closeRef}
                type="button"
                className={styles.close}
                aria-label="Close hint"
                onClick={onClose}
              >
                ×
              </button>
            </div>

            <div className={styles.popupBody}>
              <div className={styles.chefBadge}>
                <motion.img
                  src={characters.chef_thoughtful}
                  alt=""
                  className={styles.chefArt}
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.06 }}
                />
              </div>
              <SpeechBubble tone="chef" tail="left" delay={0.16} className={styles.hintBubble}>
                {hint}
              </SpeechBubble>
            </div>

            <div className={styles.popupFooter}>
              <Button size="sm" onClick={onClose}>
                Got it
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
