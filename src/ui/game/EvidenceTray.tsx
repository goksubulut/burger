import type { ReactNode } from 'react'
import { ingredients, type IngredientName } from '../assets'
import { Panel } from '../components'
import type { EvidenceCardData } from '../../types/game'
import styles from './EvidenceTray.module.css'

export interface EvidenceTrayProps {
  evidence: EvidenceCardData[]
  classifiedCount: number
  /** Custom card renderer (EvidenceCard in Phase 3). */
  renderCard?: (card: EvidenceCardData) => ReactNode
}

/** Bottom strip with the order's evidence cards. */
export function EvidenceTray({ evidence, classifiedCount, renderCard }: EvidenceTrayProps) {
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
          <li key={card.id}>{renderCard ? renderCard(card) : <PlaceholderCard card={card} />}</li>
        ))}
      </ul>
    </Panel>
  )
}

function PlaceholderCard({ card }: { card: EvidenceCardData }) {
  const art = ingredients[card.ingredient as IngredientName]
  return (
    <article className={styles.card}>
      <p className={styles.cardId}>{card.id}</p>
      {art && <img src={art} alt="" className={styles.cardArt} />}
      <h3 className={styles.cardTitle}>{card.title}</h3>
      <p className={styles.cardType}>{card.documentType}</p>
    </article>
  )
}
