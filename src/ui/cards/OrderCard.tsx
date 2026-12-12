import { Badge } from '../components'
import type { OrderView } from '../../types/game'
import { CardFrame } from './CardFrame'
import styles from './OrderCard.module.css'

export interface OrderCardProps {
  order: OrderView
  className?: string
}

const pad = (n: number) => String(n).padStart(2, '0')

export function OrderCard({ order, className }: OrderCardProps) {
  return (
    <CardFrame
      kind="order"
      meta={`${pad(order.number)} / ${pad(order.total)}`}
      className={className}
      aria-label={`Order ${order.number} of ${order.total}: ${order.burgerName}`}
    >
      <div className={styles.titleRow}>
        <h2 className={styles.name}>{order.burgerName}</h2>
        <Badge tone={order.unit.toLowerCase() as 'k1' | 'k2' | 'k3'}>{order.unit}</Badge>
      </div>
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
      {order.description && <p className={styles.description} data-part="order-description" title={order.description}>{order.description}</p>}
    </CardFrame>
  )
}
