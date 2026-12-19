import { useDroppable } from '@dnd-kit/core'
import { motion, type TargetAndTransition } from 'motion/react'
import type { CSSProperties } from 'react'
import { Icon } from '../components'
import type { Classification, EvidenceCardData, Option } from '../../types/game'
import { zoneId } from './classify/ids'
import { ZoneChip } from './classify/ZoneChip'
import { Burger } from './burger/Burger'
import { SignatureFx } from './SignatureFx'
import { useStationTheme } from './stationTheme'
import { zones, type ZoneInfo } from './zones'
import styles from './CookingStation.module.css'

/** A small reaction from the station when a card lands: the grill flares, the bin wobbles. */
const reaction: Partial<Record<string, TargetAndTransition>> = {
  grill: {
    scale: [1, 1.22, 0.96, 1],
    filter: ['brightness(1)', 'brightness(1.35) saturate(1.3)', 'brightness(1)'],
    transition: { duration: 0.6, ease: 'easeOut' },
  },
  trash: { rotate: [0, -14, 11, -6, 3, 0], y: [0, -4, 0], transition: { duration: 0.7, ease: 'easeOut' } },
}

/** A plate settling when something lands on it. */
const landing: TargetAndTransition = { y: [0, 5, -2, 0], transition: { duration: 0.45, ease: 'easeOut' } }

export interface CookingStationProps {
  /** Changes when a new order starts: the burger is served and a fresh plate arrives. */
  orderKey: string
  /** Cards the player placed, by zone, in tray order. */
  placed: Record<Classification, EvidenceCardData[]>
  missingInfo: Partial<Record<string, string>>
  missingInfoOptions: Option[]
  /** A card is selected in the tray: zones act as buttons. */
  selectedCard?: EvidenceCardData
  onPlaceSelected: (zone: Classification) => void
  onReturn: (evidenceId: string) => void
  onEditMissingInfo: (evidenceId: string) => void
  onInspect?: (card: EvidenceCardData) => void
  /** Compact height and proportional icons for modal layouts (keeps evidence cards visible). */
  compact?: boolean
}

/** The three classification areas (drop targets and click targets). */
export function CookingStation(props: CookingStationProps) {
  return (
    <div className={styles.container} data-compact={props.compact || undefined}>
      <div className={styles.station}>
        {zones.map((z, i) => (
          <DropZone key={z.id} zone={z} shortcut={i + 1} {...props} />
        ))}
      </div>
    </div>
  )
}

function DropZone({
  orderKey,
  zone: z,
  shortcut,
  placed,
  missingInfo,
  missingInfoOptions,
  selectedCard,
  onPlaceSelected,
  onReturn,
  onEditMissingInfo,
  onInspect,
  compact = false,
}: CookingStationProps & { zone: ZoneInfo; shortcut: number }) {
  const { setNodeRef, isOver, active } = useDroppable({ id: zoneId(z.id) })
  const cards = placed[z.id]
  const filled = cards.length > 0
  const themed = useStationTheme()
  const themeZone = themed?.theme.zones[z.id]
  const isBurger = z.id === 'burger' && !themeZone
  const action = themeZone?.action ?? z.action
  return (
    <section
      ref={setNodeRef}
      className={`${styles.zone} ${styles[z.id]}`}
      data-over={isOver || undefined}
      data-armed={Boolean(selectedCard || active) || undefined}
      data-filled={filled || undefined}
      data-burger={isBurger || undefined}
      data-themed={themeZone ? true : undefined}
      aria-label={`${action}: ${z.title}`}
    >
      {isBurger && (
        <div className={styles.burgerStage} onClick={() => selectedCard && onPlaceSelected(z.id)}>
          <Burger layers={cards} open={isOver} resetKey={orderKey} maxWidth={compact ? 70 : 190} />
        </div>
      )}
      <button
        type="button"
        className={styles.target}
        disabled={!selectedCard}
        onClick={() => onPlaceSelected(z.id)}
        aria-label={
          selectedCard ? `${action}: place ${selectedCard.title} here (key ${shortcut})` : action
        }
        aria-keyshortcuts={String(shortcut)}
      >
        {themeZone && (
          <motion.span
            key={cards.length}
            className={styles.themeArt}
            animate={cards.length ? reaction[z.id] ?? landing : undefined}
          >
            <img src={themeZone.image} alt="" draggable={false} />
            {cards.length > 0 && (
              <span className={styles.themeItems} aria-hidden="true">
                {cards.map((c, i) => (
                  <img key={c.id} src={themed?.artFor(c.id)} alt="" draggable={false} style={{ '--_i': i } as CSSProperties} />
                ))}
              </span>
            )}
          </motion.span>
        )}
        {!isBurger && !themeZone && (
          <motion.span
            key={cards.length}
            className={styles.art}
            animate={cards.length ? reaction[z.id] : undefined}
          >
            <Icon name={z.icon} size={compact ? (filled ? 22 : 42) : filled ? 26 : 60} />
          </motion.span>
        )}
        <span className={styles.copy}>
          <span className={styles.action}>{action}</span>
          <span className={styles.title}>{z.title}</span>
          {!filled && <span className={styles.hint}>{themeZone?.hint ?? z.hint}</span>}
        </span>
        {selectedCard && (
          <span className={styles.key} aria-hidden="true">
            {shortcut}
          </span>
        )}
      </button>

      {filled && (
        <ul className={isBurger ? styles.pills : styles.chips} aria-label={`Cards in ${action}`}>
          {cards.map((c) => (
            <ZoneChip
              key={c.id}
              card={c}
              compact={isBurger}
              needsMissingInfo={z.id === 'grill'}
              missingInfo={missingInfoOptions.find((o) => o.id === missingInfo[c.id])}
              onEditMissingInfo={() => onEditMissingInfo(c.id)}
              onInspect={onInspect}
              onReturn={() => onReturn(c.id)}
            />
          ))}
        </ul>
      )}
      {themeZone && z.id === 'burger' && cards.length > 0 && themed && (
        <SignatureFx key={cards.length} theme={themed.theme} itemArt={themed.artFor(cards[cards.length - 1].id)} />
      )}
      {filled && (
        <span className={styles.count} aria-hidden="true">
          {cards.length}
        </span>
      )}
    </section>
  )
}
