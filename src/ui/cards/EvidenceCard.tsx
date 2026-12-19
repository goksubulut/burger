import type { HTMLAttributes, KeyboardEvent } from 'react'
import { ingredients, type IngredientName } from '../assets'
import type { Classification, EvidenceCardData } from '../../types/game'
import { useStationTheme } from '../game/stationTheme'
import { CardFrame } from './CardFrame'
import { classificationLabel } from './labels'
import styles from './EvidenceCard.module.css'

export type EvidenceCardState = 'idle' | 'selected' | 'dragging' | 'classified'

export interface EvidenceCardProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  card: EvidenceCardData
  state?: EvidenceCardState
  /** Where the player placed the card. Shows the player's choice only, never correctness. */
  placedIn?: Classification
  /** `compact` for the tray (excerpt), `full` for reading the whole record. */
  /** `mini` is compact without the body text, for when the tray is only a reminder. */
  variant?: 'compact' | 'full' | 'mini'
  /** Makes the card a toggle button (click / Enter / Space). */
  onSelect?: (card: EvidenceCardData) => void
  /** Optional handler to open the full record in a modal without selecting/dragging. */
  onInspect?: (card: EvidenceCardData) => void
}

export function EvidenceCard({
  card,
  state = 'idle',
  placedIn,
  variant = 'compact',
  onSelect,
  onInspect,
  className,
  ...rest
}: EvidenceCardProps) {
  const themed = useStationTheme()
  const art = themed?.artFor(card.id) ?? ingredients[card.ingredient as IngredientName]
  const interactive = Boolean(onSelect)
  const showInspect = Boolean(onInspect) && variant !== 'full'
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSelect?.(card)
    }
  }
  return (
    <CardFrame
      as={interactive ? 'div' : 'article'}
      kind="evidence"
      meta={card.id}
      className={[styles.card, styles[variant], variant === 'mini' && styles.compact, className].filter(Boolean).join(' ')}
      data-state={state}
      data-interactive={interactive || undefined}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-pressed={interactive ? state === 'selected' : undefined}
      aria-label={interactive ? `Evidence ${card.id}: ${card.title}${placedIn ? `, placed in ${classificationLabel[placedIn]}` : ''}` : undefined}
      onClick={interactive ? () => onSelect?.(card) : undefined}
      onKeyDown={interactive ? onKeyDown : undefined}
      {...rest}
    >
      <div className={styles.top}>
        {art && <img src={art} alt="" className={styles.art} data-themed={themed ? true : undefined} draggable={false} />}
        <div className={styles.heading}>
          <h3 className={styles.title} title={card.title}>{card.title}</h3>
          <p className={styles.type}>{card.documentType}</p>
        </div>
      </div>
      <p className={styles.text} data-part="evidence-text">{card.text}</p>
      {(placedIn || showInspect) && (
        <div className={styles.footer}>
          {placedIn ? (
            <p className={styles.placed}>
              <span className={styles.dot} aria-hidden="true" />
              {classificationLabel[placedIn]}
            </p>
          ) : (
            <span />
          )}
          {/* An interactive card is itself a button, so its Read full control lives outside it
              (see InspectButton); here we only keep the room for it. */}
          {showInspect &&
            (interactive ? (
              <span className={styles.inspectSpace} aria-hidden="true" />
            ) : (
              <InspectButton card={card} onInspect={onInspect!} inline />
            ))}
        </div>
      )}
    </CardFrame>
  )
}

export interface InspectButtonProps {
  card: EvidenceCardData
  onInspect: (card: EvidenceCardData) => void
  /** Inline sits in the card footer; otherwise it overlays the footer of a sibling card. */
  inline?: boolean
}

/** Opens the full record without selecting or dragging the card. */
export function InspectButton({ card, onInspect, inline }: InspectButtonProps) {
  return (
    <button
      type="button"
      className={[styles.inspect, !inline && styles.inspectOverlay].filter(Boolean).join(' ')}
      aria-label={`Read full record ${card.id}`}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation()
        onInspect(card)
      }}
      onKeyDown={(e) => e.stopPropagation()}
    >
      Read full
    </button>
  )
}
