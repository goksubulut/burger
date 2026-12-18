import type { OrderResultSummary } from '../../storage/types'
import type { GoalRating } from '../../types/game'
import styles from './BurgerTrayPreview.module.css'

export interface BurgerTrayPreviewProps {
  completedOrders: readonly OrderResultSummary[]
  totalStations?: number
}

const TAMAR_LETTER: Record<GoalRating, 'N' | 'P' | 'L' | 'F'> = {
  'not-achieved': 'N',
  'partially-achieved': 'P',
  'largely-achieved': 'L',
  'fully-achieved': 'F',
}

interface LayerSpec {
  stationNumber: number
  label: string
}

const BURGER_LAYERS: readonly LayerSpec[] = [
  { stationNumber: 1, label: 'Patty (2.1)' },
  { stationNumber: 2, label: 'Lettuce & Pickles (2.6)' },
  { stationNumber: 3, label: 'Cheese (2.2)' },
  { stationNumber: 4, label: 'Sauce (2.3)' },
  { stationNumber: 5, label: 'Toasted Bun (2.4)' },
  { stationNumber: 6, label: 'Plated Box (2.5)' },
]

/** Compact live burger tray preview adding each layer as Stations 1–6 finish, styled by N/P/L/F outcome. */
export function BurgerTrayPreview({ completedOrders, totalStations = 6 }: BurgerTrayPreviewProps) {
  const byOrderNumber = new Map(completedOrders.map((o) => [o.orderNumber, o]))
  const doneCount = Math.min(totalStations, completedOrders.length)

  return (
    <section className={styles.tray} aria-label="Live burger tray">
      <div className={styles.head}>
        <span className={styles.eyebrow}>Burger Tray</span>
        <span className={styles.counter}>
          {doneCount}/{totalStations} layers
        </span>
      </div>

      <div className={styles.svgWrap} aria-hidden="true">
        <svg viewBox="0 0 180 120" className={styles.svg}>
          {/* Serving tray */}
          <rect x="16" y="96" width="148" height="12" rx="6" fill="#d8c3a5" />
          <rect x="26" y="94" width="128" height="5" rx="2.5" fill="#fffcf6" />

          {/* Bottom bun base always sits on the tray */}
          <path d="M44 82 Q44 93 90 93 Q136 93 136 82 Z" fill="#e1a854" />

          {/* Station 1: Patty */}
          {byOrderNumber.get(1) && (
            <rect
              x="40"
              y="72"
              width="100"
              height="10"
              rx="5"
              className={styles.layer}
              data-rating={byOrderNumber.get(1)!.ratingExpert}
              fill="#723a20"
            />
          )}

          {/* Station 2: Lettuce & Pickles */}
          {byOrderNumber.get(2) && (
            <path
              d="M40 68 Q52 62 64 68 Q76 72 90 67 Q104 62 116 68 Q128 72 140 67"
              stroke="#3f9469"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              className={styles.layer}
              data-rating={byOrderNumber.get(2)!.ratingExpert}
            />
          )}

          {/* Station 3: Cheese */}
          {byOrderNumber.get(3) && (
            <path
              d="M44 62 L136 62 L126 70 L114 62 L90 71 L66 62 L54 69 Z"
              fill="#efb32f"
              className={styles.layer}
              data-rating={byOrderNumber.get(3)!.ratingExpert}
            />
          )}

          {/* Station 4: Sauce */}
          {byOrderNumber.get(4) && (
            <path
              d="M48 56 Q68 51 88 56 Q110 60 132 55"
              stroke="#c8453e"
              strokeWidth="4.5"
              fill="none"
              strokeLinecap="round"
              className={styles.layer}
              data-rating={byOrderNumber.get(4)!.ratingExpert}
            />
          )}

          {/* Station 5: Toasted Top Bun */}
          {byOrderNumber.get(5) && (
            <g className={styles.layer} data-rating={byOrderNumber.get(5)!.ratingExpert}>
              <path d="M44 52 Q44 28 90 28 Q136 28 136 52 Z" fill="#eba949" />
              <circle cx="72" cy="39" r="2" fill="#fffaf1" />
              <circle cx="90" cy="35" r="2" fill="#fffaf1" />
              <circle cx="108" cy="40" r="2" fill="#fffaf1" />
            </g>
          )}

          {/* Station 6: Packaging / Quality Seal */}
          {byOrderNumber.get(6) && (
            <g className={styles.layer} data-rating={byOrderNumber.get(6)!.ratingExpert}>
              <rect
                x="28"
                y="20"
                width="124"
                height="76"
                rx="12"
                fill="none"
                stroke="#3f9469"
                strokeWidth="2.5"
                strokeDasharray="6 4"
              />
              <circle cx="144" cy="28" r="10" fill="#efb32f" />
              <path
                d="M140 28 L143 31 L149 25"
                stroke="#fffaf1"
                strokeWidth="2.2"
                fill="none"
                strokeLinecap="round"
              />
            </g>
          )}
        </svg>
      </div>

      <ul className={styles.chips}>
        {BURGER_LAYERS.map((layer) => {
          const done = byOrderNumber.get(layer.stationNumber)
          const rating = done?.ratingExpert
          return (
            <li
              key={layer.stationNumber}
              className={styles.chip}
              data-done={Boolean(done) || undefined}
              data-rating={rating}
            >
              <span className={styles.chipName}>
                {layer.stationNumber}. {layer.label}
              </span>
              <span className={styles.chipBadge}>{rating ? TAMAR_LETTER[rating] : '—'}</span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
