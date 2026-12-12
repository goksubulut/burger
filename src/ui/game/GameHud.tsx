import { branding } from '../assets'
import { Badge, Icon, IconButton, StepProgress } from '../components'
import type { OrderView } from '../../types/game'
import { AnimatedNumber } from './motion/AnimatedNumber'
import styles from './GameHud.module.css'

export interface GameHudProps {
  order: OrderView
  score: number
  onOpenSettings?: () => void
}

const pad = (n: number) => String(n).padStart(2, '0')

export function GameHud({ order, score, onOpenSettings }: GameHudProps) {
  return (
    <header className={styles.hud}>
      <img src={branding.logo} alt="Test Kitchen" className={styles.logo} />

      <div className={styles.order}>
        <h1 className={styles.orderNumber}>
          Order {pad(order.number)} <span className={styles.of}>/ {pad(order.total)}</span>
        </h1>
        <p className={styles.meta}>
          <Badge tone={order.unit.toLowerCase() as 'k1' | 'k2' | 'k3'}>{order.unit}</Badge>
          <span>{order.processArea}</span>
        </p>
      </div>

      <div className={styles.progress}>
        <p className={styles.label} aria-hidden="true">
          Order progress
        </p>
        <StepProgress current={order.number} total={order.total} label="Order progress" />
      </div>

      <div className={styles.score} aria-live="polite">
        <Icon name="star" size="md" />
        <span className={styles.label}>Score</span>
        <span className="tk-visually-hidden">{score}</span>
        <span className={styles.scoreValue} aria-hidden="true">
          <AnimatedNumber value={score} />
        </span>
      </div>

      <IconButton icon="settings" label="Settings" onClick={onOpenSettings} />
    </header>
  )
}
