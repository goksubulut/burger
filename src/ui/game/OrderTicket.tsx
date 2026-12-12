import { AnimatePresence, motion } from 'motion/react'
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
      <div className={styles.slot}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={order.orderId}
            className={styles.slotItem}
            initial={{ y: -48, rotate: -3, opacity: 0 }}
            animate={{ y: 0, rotate: 0, opacity: 1 }}
            exit={{
              y: -36,
              x: 40,
              rotate: 7,
              opacity: 0,
              transition: { duration: 0.35, ease: [0.4, 0, 1, 1] },
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.2 }}
          >
            <OrderCard order={order} className={styles.card} />
          </motion.div>
        </AnimatePresence>
      </div>
      <button type="button" className={styles.recipe} onClick={onOpenRecipe}>
        <Icon name="recipe" size="lg" />
        <span>
          <strong>Recipe card</strong>
          <span className={styles.recipeHint} data-part="recipe-hint">Review the goal and key concepts</span>
        </span>
        <span aria-hidden="true" className={styles.chevron}>
          ›
        </span>
      </button>
    </aside>
  )
}
