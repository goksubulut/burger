import { useDraggable } from '@dnd-kit/core'
import type { EvidenceCardData, Option } from '../../../types/game'
import styles from './classify.module.css'

export interface ZoneChipProps {
  card: EvidenceCardData
  /** One-line pill (used under the burger). */
  compact?: boolean
  /** Only for cards in the grill. */
  needsMissingInfo?: boolean
  missingInfo?: Option
  onEditMissingInfo?: () => void
  onInspect?: (card: EvidenceCardData) => void
  onReturn: () => void
}

/** A classified card inside a zone. Drag it to another zone, or send it back to the tray. */
export function ZoneChip({ card, compact = false, needsMissingInfo, missingInfo, onEditMissingInfo, onInspect, onReturn }: ZoneChipProps) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: card.id })
  const { onKeyDown: _ignored, ...pointerListeners } = listeners ?? {}
  void _ignored
  return (
    <li
      title={compact ? card.title : undefined}
      ref={setNodeRef} className={compact ? `${styles.chip} ${styles.pill}` : styles.chip} data-dragging={isDragging || undefined} {...pointerListeners}>
      <span className={styles.chipText}>
        {onInspect ? (
          <button
            type="button"
            className={styles.chipInspect}
            aria-label={`Read full record ${card.id}: ${card.title}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation()
              onInspect(card)
            }}
          >
            <span className={styles.chipId}>{card.id}</span>
            {!compact && <span className={styles.chipTitle}>{card.title}</span>}
          </button>
        ) : (
          <>
            <span className={styles.chipId}>{card.id}</span>
            {!compact && <span className={styles.chipTitle}>{card.title}</span>}
          </>
        )}
        {needsMissingInfo && (
          <button
            type="button"
            className={styles.missing}
            data-empty={!missingInfo || undefined}
            onClick={onEditMissingInfo}
          >
            {missingInfo ? `Missing: ${missingInfo.label}` : 'Choose what is missing'}
          </button>
        )}
      </span>
      <button type="button" className={styles.return} onClick={onReturn} aria-label={`Return ${card.title} to the tray`} title="Return to tray">
        ×
      </button>
    </li>
  )
}
