import type { OrderResultSummary } from '../../storage/types'
import type { GoalRating } from '../../types/game'
import { revealArt } from '../game/stationTheme'

export type LayerQuality = 'perfect' | 'off' | 'ruined'
export type Medal = 'gold' | 'silver' | 'bronze'

const BANDS: GoalRating[] = ['not-achieved', 'partially-achieved', 'largely-achieved', 'fully-achieved']

/** Burger artboard (layer canvases are 720 × 240, centred at x = 40). */
export const BURGER_ARTBOARD = { w: 800, h: 760, layerX: 40, layerW: 720, layerH: 240, plateTop: 460, plateH: 280 }

/** Stack order and placement; packaging wraps the lower half, so it is drawn last over the patty. */
const LAYERS = [
  { station: 1, key: '01_patty', name: 'Patty', area: '2.1 Test Policy & Strategy', top: 370 },
  { station: 2, key: '02_lettuce', name: 'Lettuce & pickles', area: '2.6 Implementation & Habit', top: 296 },
  { station: 3, key: '03_cheese', name: 'Cheese', area: '2.2 Test Planning', top: 251 },
  { station: 4, key: '04_sauce', name: 'Sauce', area: '2.3 Test Monitoring & Control', top: 224 },
  { station: 5, key: '05_bun_top', name: 'Bun', area: '2.4 Test Design & Execution', top: 195 },
  { station: 6, key: '06_box', name: 'Packaging', area: '2.5 Test Environment', top: 419 },
] as const

export const QUALITY_POINTS: Record<LayerQuality, number> = { perfect: 2, off: 1, ruined: 0 }

export interface BurgerLayer {
  station: number
  key: string
  name: string
  area: string
  /** Top edge on the artboard. */
  top: number
  quality: LayerQuality
  player: GoalRating
  expert: GoalRating
  /** Positive: rated higher than the evidence supports. */
  diff: number
  image: string
}

export interface BurgerResult {
  layers: BurgerLayer[]
  /** 0–100: perfect layers count 2, one band off 1, two or more 0. */
  quality: number
  medal: Medal
  plate: string
  medalImage: string
}

/** Each station's layer is cooked as well as the player's TAMAR band matched the expert's. */
export function buildBurger(completedOrders: readonly OrderResultSummary[]): BurgerResult {
  const byNumber = new Map(completedOrders.map((o) => [o.orderNumber, o]))
  const layers = LAYERS.flatMap((l) => {
    const o = byNumber.get(l.station)
    if (!o) return []
    const diff = BANDS.indexOf(o.ratingPlayer) - BANDS.indexOf(o.ratingExpert)
    const d = Math.abs(diff)
    const quality: LayerQuality = d === 0 ? 'perfect' : d === 1 ? 'off' : 'ruined'
    return [{ ...l, quality, player: o.ratingPlayer, expert: o.ratingExpert, diff, image: revealArt.layer(l.key, quality) }]
  })
  const quality = layers.length
    ? Math.round((layers.reduce((s, l) => s + QUALITY_POINTS[l.quality], 0) / (layers.length * 2)) * 100)
    : 0
  const medal: Medal = quality >= 85 ? 'gold' : quality >= 50 ? 'silver' : 'bronze'
  return { layers, quality, medal, plate: revealArt.plate, medalImage: revealArt.badge(medal) }
}
