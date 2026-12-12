import type { ReactNode } from 'react'
import { Icon } from '../components'
import type { Classification } from '../../types/game'
import { zones } from './zones'
import styles from './CookingStation.module.css'

export interface CookingStationProps {
  /** Number of cards currently in each zone. */
  counts: Record<Classification, number>
  /** Optional content rendered inside each zone (cards, burger stack) — Phase 4/5. */
  renderZone?: (zone: Classification) => ReactNode
}

/** The three classification areas. Drag & drop is added in Phase 4. */
export function CookingStation({ counts, renderZone }: CookingStationProps) {
  return (
    <div className={styles.station}>
      {zones.map((z) => (
        <section key={z.id} className={`${styles.zone} ${styles[z.id]}`} aria-label={`${z.action}: ${z.title}`}>
          <div className={styles.art}>
            <Icon name={z.icon} size={60} />
          </div>
          <div className={styles.copy}>
            <h3 className={styles.action}>{z.action}</h3>
            <p className={styles.title}>{z.title}</p>
            <p className={styles.hint}>{z.hint}</p>
          </div>
          {counts[z.id] > 0 && (
            <span className={styles.count} aria-label={`${counts[z.id]} cards`}>
              {counts[z.id]}
            </span>
          )}
          {renderZone?.(z.id)}
        </section>
      ))}
    </div>
  )
}
