import type { ReactNode } from 'react'
import { branding } from '../assets'
import { Badge, Icon, IconButton } from '../components'
import type { GamePhase, OrderView } from '../../types/game'
import { AnimatedNumber } from './motion/AnimatedNumber'
import { TMMI_STATIONS } from './stations'
import styles from './GameHud.module.css'

export interface GameHudProps {
  order: OrderView
  score: number
  phase?: GamePhase
  topStrip?: ReactNode
  onOpenSettings?: () => void
}

const pad = (n: number) => String(n).padStart(2, '0')

export function GameHud({ order, score, phase, topStrip, onOpenSettings }: GameHudProps) {
  const stations = TMMI_STATIONS.slice(0, order.total)

  return (
    <div className={styles.hudWrap}>
      {topStrip && <div className={styles.topStrip}>{topStrip}</div>}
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
            Kitchen stations
          </p>
          <ol className={styles.stations} aria-label="Kitchen stations">
            {stations.map((station) => {
              const status =
                phase === 'completed' || station.number < order.number
                  ? 'completed'
                  : station.number === order.number
                    ? 'active'
                    : 'locked'
              const statusText =
                status === 'completed' ? 'completed' : status === 'active' ? 'active' : 'locked'

              return (
                <li
                  key={station.number}
                  className={styles.station}
                  data-status={status}
                  aria-current={status === 'active' ? 'step' : undefined}
                  title={`Station ${station.number}: ${station.fullName} (${statusText})`}
                >
                  <span className={styles.stationBadge} aria-hidden="true">
                    {status === 'completed' ? (
                      <Icon name="correct" size={11} />
                    ) : status === 'locked' ? (
                      <Icon name="lock" size={11} />
                    ) : (
                      station.number
                    )}
                  </span>
                  <span className={styles.stationText}>
                    <span className={styles.stationCode}>{station.code}</span>
                    <span className={styles.stationName}>{station.shortName}</span>
                  </span>
                  <span className="tk-visually-hidden">
                    {`Station ${station.number}: ${station.fullName} (${statusText})`}
                  </span>
                </li>
              )
            })}
          </ol>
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
    </div>
  )
}
