import type { ReactNode } from 'react'
import { Panel } from '../components'
import { EvidenceCard } from '../cards'
import type { Classification, EvidenceCardData } from '../../types/game'
import styles from './EvidenceTray.module.css'

export interface EvidenceTrayProps {
  evidence: EvidenceCardData[]
  classifiedCount: number
  /** Player's placements, used to show classified state. */
  placements?: Partial<Record<string, Classification>>
  /** Custom card renderer (drag & drop wraps cards in Phase 4). */
  renderCard?: (card: EvidenceCardData) => ReactNode
}

/** Bottom strip with the order's evidence cards. */
export function EvidenceTray({ evidence, classifiedCount, placements = {}, renderCard }: EvidenceTrayProps) {
  return (
    <Panel
      eyebrow="Your mise en place"
      title="Evidence cards"
      tone="plum"
      aside={
        <span className={styles.counter}>
          <strong>{classifiedCount}</strong> / {evidence.length} classified
        </span>
      }
    >
      <ul className={styles.cards} style={{ ['--count' as string]: evidence.length }}>
        {evidence.map((card) => (
          <li key={card.id}>
            {renderCard ? (
              renderCard(card)
            ) : (
              <EvidenceCard
                card={card}
                placedIn={placements[card.id]}
                state={placements[card.id] ? 'classified' : 'idle'}
              />
            )}
          </li>
        ))}
      </ul>
    </Panel>
  )
}
