import type { OrderResultSummary } from '../../storage/types'
import { Burger, type BurgerLayer } from '../game/burger/Burger'
import { kitchenArt } from './art'
import { boxStyle, ISLAND_BOX } from './kitchenMap'
import styles from './KitchenOverworld.module.css'

export interface CenterPrepIslandProps {
  completedOrders: readonly OrderResultSummary[]
  totalStations: number
}

/** Filling added by stations 1–4; station 5 closes the bun and station 6 boxes the burger. */
const STATION_LAYER: Record<number, string> = {
  1: 'patty',
  2: 'lettuce',
  3: 'cheese',
  4: 'tomato',
}

/**
 * Central island from the 2.5D layout pack. The Friday Feast burger is stacked on its plate
 * with the approved ingredient art as stations complete.
 */
export function CenterPrepIsland({ completedOrders, totalStations }: CenterPrepIslandProps) {
  const done = new Set(completedOrders.map((o) => o.orderNumber))
  const doneCount = Math.min(totalStations, completedOrders.length)
  const ready = doneCount >= totalStations

  const layers: BurgerLayer[] = Object.entries(STATION_LAYER)
    .filter(([n]) => done.has(Number(n)))
    .map(([n, ingredient]) => ({ id: `station-${n}`, ingredient }))

  return (
    <div
      className={styles.prepIsland}
      style={{ ...boxStyle(ISLAND_BOX), zIndex: Math.round(ISLAND_BOX.y + ISLAND_BOX.h) }}
      data-ready={ready || undefined}
      aria-hidden="true"
    >
      <img src={kitchenArt.island} alt="" className={styles.islandImg} draggable={false} />
      {/* The plate sits at (960, 585) on the 1920 × 1200 canvas. */}
      <div className={styles.islandBurger}>
        <Burger layers={layers} open={!done.has(5)} resetKey="friday-feast" maxWidth={120} />
      </div>
      <div className={styles.islandPlaque}>
        <span>{ready ? 'Burger Ready · Go Serve!' : `Prep Island · ${doneCount}/${totalStations}`}</span>
      </div>
    </div>
  )
}
