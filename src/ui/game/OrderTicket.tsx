import { Icon, Panel } from '../components'
import type { OrderView } from '../../types/game'
import styles from './OrderTicket.module.css'

export interface OrderTicketProps {
  order: OrderView
  onOpenRecipe: () => void
}

/** Left column: the order the player is cooking. Full OrderCard comes in Phase 3. */
export function OrderTicket({ order, onOpenRecipe }: OrderTicketProps) {
  return (
    <Panel eyebrow="Order ticket" title={order.burgerName} tone="red" as="aside" aria-label="Order ticket" style={{ height: '100%' }}>
      <dl className={styles.facts}>
        <div>
          <dt>Process area</dt>
          <dd>{order.processArea}</dd>
        </div>
        <div className={styles.goal}>
          <dt>Target goal</dt>
          <dd>{order.goal}</dd>
        </div>
      </dl>
      <p className={styles.description}>{order.description}</p>
      <button type="button" className={styles.recipe} onClick={onOpenRecipe}>
        <Icon name="recipe" size="lg" />
        <span>
          <strong>Recipe card</strong>
          <span className={styles.recipeHint}>Review the goal and key concepts</span>
        </span>
        <span aria-hidden="true" className={styles.chevron}>›</span>
      </button>
    </Panel>
  )
}
