import { useDroppable } from '@dnd-kit/core'
import { Icon } from '../components'
import type { Classification, EvidenceCardData, Option } from '../../types/game'
import { zoneId } from './classify/ids'
import { ZoneChip } from './classify/ZoneChip'
import { zones, type ZoneInfo } from './zones'
import styles from './CookingStation.module.css'

export interface CookingStationProps {
  /** Cards the player placed, by zone, in tray order. */
  placed: Record<Classification, EvidenceCardData[]>
  missingInfo: Partial<Record<string, string>>
  missingInfoOptions: Option[]
  /** A card is selected in the tray: zones act as buttons. */
  selectedCard?: EvidenceCardData
  onPlaceSelected: (zone: Classification) => void
  onReturn: (evidenceId: string) => void
  onEditMissingInfo: (evidenceId: string) => void
}

/** The three classification areas (drop targets and click targets). */
export function CookingStation(props: CookingStationProps) {
  return (
    <div className={styles.station}>
      {zones.map((z, i) => (
        <DropZone key={z.id} zone={z} shortcut={i + 1} {...props} />
      ))}
    </div>
  )
}

function DropZone({
  zone: z,
  shortcut,
  placed,
  missingInfo,
  missingInfoOptions,
  selectedCard,
  onPlaceSelected,
  onReturn,
  onEditMissingInfo,
}: CookingStationProps & { zone: ZoneInfo; shortcut: number }) {
  const { setNodeRef, isOver, active } = useDroppable({ id: zoneId(z.id) })
  const cards = placed[z.id]
  const filled = cards.length > 0
  return (
    <section
      ref={setNodeRef}
      className={`${styles.zone} ${styles[z.id]}`}
      data-over={isOver || undefined}
      data-armed={Boolean(selectedCard || active) || undefined}
      data-filled={filled || undefined}
      aria-label={`${z.action}: ${z.title}`}
    >
      <button
        type="button"
        className={styles.target}
        disabled={!selectedCard}
        onClick={() => onPlaceSelected(z.id)}
        aria-label={selectedCard ? `${z.action}: place ${selectedCard.title} here (key ${shortcut})` : `${z.action}`}
        aria-keyshortcuts={String(shortcut)}
      >
        <span className={styles.art}>
          <Icon name={z.icon} size={filled ? 26 : 60} />
        </span>
        <span className={styles.copy}>
          <span className={styles.action}>{z.action}</span>
          <span className={styles.title}>{z.title}</span>
          {!filled && <span className={styles.hint}>{z.hint}</span>}
        </span>
        {selectedCard && <span className={styles.key} aria-hidden="true">{shortcut}</span>}
      </button>

      {filled && (
        <ul className={styles.chips} aria-label={`Cards in ${z.action}`}>
          {cards.map((c) => (
            <ZoneChip
              key={c.id}
              card={c}
              needsMissingInfo={z.id === 'grill'}
              missingInfo={missingInfoOptions.find((o) => o.id === missingInfo[c.id])}
              onEditMissingInfo={() => onEditMissingInfo(c.id)}
              onReturn={() => onReturn(c.id)}
            />
          ))}
        </ul>
      )}
      {filled && (
        <span className={styles.count} aria-hidden="true">
          {cards.length}
        </span>
      )}
    </section>
  )
}
