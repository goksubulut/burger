import { useDroppable } from '@dnd-kit/core'
import type { ReactNode } from 'react'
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
}

/** Bottom strip with the order's evidence cards; also the drop target for undo. */
export function EvidenceTray({ cards, total, classifiedCount, renderCard, droppable = false }: EvidenceTrayProps) {
  const { setNodeRef, isOver, active } = useDroppable({ id: TRAY_ID, disabled: !droppable })
  const left = total - classifiedCount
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
          <ul className={styles.cards} style={{ ['--count' as string]: Math.max(cards.length, 3) }}>
            {cards.map((card) => (
              <li key={card.id}>{renderCard(card)}</li>
            ))}
          </ul>
        ) : (
          <div className={styles.empty}>
            <Icon name="approved" size={36} />
            <p>
              Every card is on the station. Move any card back here to rethink it, or confirm when you are ready.
            </p>
          </div>
        )}
      </div>
    </Panel>
  )
}
