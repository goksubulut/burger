import type { OrderResultSummary } from '../../storage/types'
import styles from './KitchenOverworld.module.css'

export interface CenterPrepIslandProps {
  completedOrders: readonly OrderResultSummary[]
  totalStations: number
}

/**
 * 2.5D wooden Prep Island sitting in the center of the kitchen floor,
 * visibly assembling the Friday Feast Burger layer-by-layer on an oak cutting board as stations complete.
 */
export function CenterPrepIsland({ completedOrders, totalStations }: CenterPrepIslandProps) {
  const byOrder = new Map(completedOrders.map((o) => [o.orderNumber, o]))
  const doneCount = Math.min(totalStations, completedOrders.length)
  const ready = doneCount >= totalStations

  return (
    <div className={styles.prepIsland} data-ready={ready || undefined} aria-hidden="true">
      {/* Grounded 2.5D wooden butcher-block island surface + bevel front */}
      <div className={styles.islandTop}>
        <svg viewBox="0 0 180 112" className={styles.islandSvg}>
          {/* Oak cutting board */}
          <rect x="20" y="14" width="140" height="82" rx="14" fill="#e5be8a" stroke="#9e6d3b" strokeWidth="2.4" />
          <circle cx="30" cy="55" r="3" fill="#9e6d3b" />
          {/* Ceramic assembly plate */}
          <ellipse cx="90" cy="58" rx="48" ry="30" fill="#fffcf6" stroke="#d8c3a5" strokeWidth="2.2" />
          <ellipse cx="90" cy="58" rx="38" ry="22" fill="none" stroke="#efe2cd" strokeWidth="1.4" />

          {/* Bottom bun base always on plate */}
          <path d="M56 64 Q56 75 90 75 Q124 75 124 64 Z" fill="#dca14e" stroke="#9e671e" strokeWidth="1.5" />

          {/* Layer 1: Grill / Patty (2.1) */}
          {byOrder.get(1) && (
            <ellipse
              cx="90"
              cy="61"
              rx="35"
              ry="7.5"
              fill={byOrder.get(1)!.ratingExpert === 'not-achieved' ? '#583d32' : '#7b3e22'}
              stroke="#4a2210"
              strokeWidth="1.5"
              opacity={byOrder.get(1)!.ratingExpert === 'not-achieved' ? 0.65 : 1}
            />
          )}

          {/* Layer 2: Lettuce & Pickles (2.6) */}
          {byOrder.get(2) && (
            <path
              d="M54 57 Q64 50 74 56 Q84 61 92 54 Q102 49 112 56 Q120 60 127 55"
              fill="none"
              stroke="#3f9469"
              strokeWidth="5.5"
              strokeLinecap="round"
              opacity={byOrder.get(2)!.ratingExpert === 'not-achieved' ? 0.5 : 1}
            />
          )}

          {/* Layer 3: Cheese (2.2) */}
          {byOrder.get(3) && (
            <path
              d="M56 51 H124 L115 59 L102 52 L90 60 L77 52 L64 58 Z"
              fill="#efb32f"
              stroke="#c98d12"
              strokeWidth="1.2"
              opacity={byOrder.get(3)!.ratingExpert === 'not-achieved' ? 0.5 : 1}
            />
          )}

          {/* Layer 4: Sauce & Quality Check (2.3) */}
          {byOrder.get(4) && (
            <path
              d="M60 47 Q75 43 90 48 Q105 52 120 46"
              fill="none"
              stroke="#c8453e"
              strokeWidth="4"
              strokeLinecap="round"
              opacity={byOrder.get(4)!.ratingExpert === 'not-achieved' ? 0.5 : 1}
            />
          )}

          {/* Layer 5: Toasted Top Bun (2.4) */}
          {byOrder.get(5) && (
            <g opacity={byOrder.get(5)!.ratingExpert === 'not-achieved' ? 0.65 : 1}>
              <path d="M56 46 Q56 26 90 26 Q124 26 124 46 Z" fill="#eba949" stroke="#9e671e" strokeWidth="1.5" />
              <circle cx="76" cy="35" r="1.8" fill="#fffaf1" />
              <circle cx="90" cy="32" r="1.8" fill="#fffaf1" />
              <circle cx="104" cy="36" r="1.8" fill="#fffaf1" />
            </g>
          )}

          {/* Layer 6: Boxed & Verified Quality Seal (2.5) */}
          {byOrder.get(6) && (
            <g>
              <rect
                x="44"
                y="20"
                width="92"
                height="62"
                rx="10"
                fill="none"
                stroke="#3f9469"
                strokeWidth="2.4"
                strokeDasharray="6 3"
              />
              <circle cx="136" cy="24" r="10" fill="#efb32f" stroke="#7d5207" strokeWidth="1.4" />
              <path d="M132 24 L135 27 L141 21" fill="none" stroke="#fffaf1" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}
        </svg>
      </div>

      {/* Compact wood plaque label on front face of island */}
      <div className={styles.islandPlaque}>
        <span>{ready ? 'Burger Ready · Go Serve!' : `Prep Island · ${doneCount}/${totalStations}`}</span>
      </div>
    </div>
  )
}
