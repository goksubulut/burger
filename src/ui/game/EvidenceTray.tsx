import { useDroppable } from '@dnd-kit/core'
import { motion } from 'motion/react'
import { useEffect, useState, type ReactNode } from 'react'
import { Icon, Panel } from '../components'
import type { EvidenceCardData } from '../../types/game'
import { TRAY_ID } from './classify/ids'
import styles from './EvidenceTray.module.css'

export interface EvidenceTrayProps {
  /** Cards shown in the tray (unclassified ones while sorting). */
  cards: EvidenceCardData[]
  total: number
  classifiedCount: number
  renderCard: (card: EvidenceCardData) => ReactNode
  /** Accept cards dropped back from the station. */
  droppable?: boolean
  /** Changes with each order, so the new hand is dealt in. */
  dealKey?: string
}

/** Bottom strip with the order's evidence cards; also the drop target for undo. */
export function EvidenceTray({
  cards,
  total,
  classifiedCount,
  renderCard,
  droppable = false,
  dealKey,
}: EvidenceTrayProps) {
  const { setNodeRef, isOver, active } = useDroppable({ id: TRAY_ID, disabled: !droppable })
  const left = total - classifiedCount
  // Stagger only while a new hand is being dealt; a card sent back later just slides in.
  const [dealt, setDealt] = useState<string | undefined>(undefined)
  const dealing = dealt !== dealKey
  useEffect(() => {
    const t = setTimeout(() => setDealt(dealKey), 1200)
    return () => clearTimeout(t)
  }, [dealKey])
  return (
    <Panel
      eyebrow="Your mise en place"
      title="Evidence cards"
      tone="plum"
      aside={
        <span className={styles.counter} aria-live="polite">
          <strong>{classifiedCount}</strong> / {total} classified
          {droppable && left > 0 && <span className={styles.left}> · {left} left</span>}
        </span>
      }
    >
      <p id="tk-classify-help" className="tk-visually-hidden">
        Drag a card to a station, or press Enter to select it and then choose a station or press 1, 2 or 3.
      </p>
      <div
        ref={setNodeRef}
        className={styles.dropArea}
        data-over={isOver || undefined}
        data-armed={(droppable && Boolean(active)) || undefined}
      >
        {cards.length > 0 ? (
          <ul
            key={dealKey}
            className={styles.cards}
            style={{ ['--count' as string]: Math.max(cards.length, 3) }}
            aria-label="Evidence cards"
            // Focusable so the row can be scrolled with the keyboard on phones.
            tabIndex={droppable ? undefined : 0}
          >
            {cards.map((card, i) => (
              <motion.li
                key={card.id}
                layout="position"
                initial={{ opacity: 0, y: 36, rotate: i % 2 ? 3 : -3, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
                transition={{
                  layout: { type: 'spring', stiffness: 380, damping: 34 },
                  default: {
                    type: 'spring',
                    stiffness: 260,
                    damping: 22,
                    delay: dealing ? 0.35 + i * 0.07 : 0,
                  },
                  opacity: { duration: 0.25, delay: dealing ? 0.35 + i * 0.07 : 0 },
                }}
              >
                {renderCard(card)}
              </motion.li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <Icon name="approved" size={36} />
            <p>
              Every card is on the station. Move any card back here to rethink it, or confirm when you are
              ready.
            </p>
          </div>
        )}
      </div>
    </Panel>
  )
}
