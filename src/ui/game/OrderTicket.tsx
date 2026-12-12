import { Icon } from '../components'
import { OrderCard } from '../cards'
import type { OrderView } from '../../types/game'
import styles from './OrderTicket.module.css'

export interface OrderTicketProps {
  order: OrderView
  onOpenRecipe: () => void
}

/** Left column: the order card and the way back into the recipe. */
export function OrderTicket({ order, onOpenRecipe }: OrderTicketProps) {
  return (
    <aside className={styles.ticket} aria-label="Order ticket">
      <OrderCard order={order} className={styles.card} />
      <button type="button" className={styles.recipe} onClick={onOpenRecipe}>
        <Icon name="recipe" size="lg" />
        <span>
          <strong>Recipe card</strong>
          <span className={styles.recipeHint}>Review the goal and key concepts</span>
        </span>
        <span aria-hidden="true" className={styles.chevron}>›</span>
      </button>
    </aside>
  )
}
