import { characters } from '../assets'
import { Panel } from '../components'
import type { CustomerState } from '../../types/game'
import { customerPortrait } from './expressions'
import styles from './CustomerPanel.module.css'

export interface CustomerPanelProps {
  customer: CustomerState
  /** Shown when the engine has no line yet. */
  fallbackLine?: string
}

export function CustomerPanel({ customer, fallbackLine }: CustomerPanelProps) {
  const mood = customerPortrait[customer.expression]
  const line = customer.line ?? fallbackLine
  return (
    <Panel eyebrow="Customer" tone="plum" as="aside" aria-label="Customer" style={{ height: '100%' }}>
      <figure className={styles.figure}>
        <div className={styles.stage}>
          <img
            key={mood}
            src={characters[`customer_${mood}`]}
            alt={`Customer looks ${customer.expression}`}
            className={styles.portrait}
          />
        </div>
        {line && (
          <figcaption className={styles.bubble} aria-live="polite">
            “{line}”
          </figcaption>
        )}
      </figure>
    </Panel>
  )
}
