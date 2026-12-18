import type { GamePhase, Unit } from '../../types/game'

export type StationStatus = 'completed' | 'active' | 'locked'

export interface Point {
  x: number
  y: number
}

export interface OverworldStation {
  number: 1 | 2 | 3 | 4 | 5 | 6
  id: string
  stationName: string
  ingredientName: string
  ingredientKey: 'patty' | 'lettuce' | 'cheese' | 'ketchup' | 'bun_top' | 'tray'
  processAreaCode: string
  processAreaName: string
  unit: Unit
  /** Percentage position (0–100) of the counter tile on the 2D top-down kitchen map. */
  pos: Point
  /** Percentage position (0–100) inside the walkable floor where the chef stands to interact. */
  interactPoint: Point
}

export interface ServicePassStation {
  id: 'service-pass'
  title: string
  subtitle: string
  pos: Point
  interactPoint: Point
}

/** Walkable interior kitchen floor bounds (percentage coordinates inside the 2D kitchen map). */
export const WALK_BOUNDS = {
  minX: 25,
  maxX: 75,
  minY: 24,
  maxY: 73,
} as const

export const DEFAULT_CHEF_POS: Point = { x: 50, y: 49 }

export const INTERACTION_RADIUS = 16

/** Sequential 1–6 burger-building stations mapped 1:1 to TMMi v2.0 Level 2 process areas. */
export const OVERWORLD_STATIONS: readonly OverworldStation[] = [
  {
    number: 1,
    id: 'station-1',
    stationName: 'Grill / Patty',
    ingredientName: 'Patty',
    ingredientKey: 'patty',
    processAreaCode: '2.1',
    processAreaName: 'Test Policy & Strategy',
    unit: 'K1',
    pos: { x: 13, y: 34 },
    interactPoint: { x: 28, y: 34 },
  },
  {
    number: 2,
    id: 'station-2',
    stationName: 'Prep Board · Lettuce & Pickles',
    ingredientName: 'Lettuce & Pickles',
    ingredientKey: 'lettuce',
    processAreaCode: '2.6',
    processAreaName: 'Implementation & Habit',
    unit: 'K1',
    pos: { x: 13, y: 66 },
    interactPoint: { x: 28, y: 66 },
  },
  {
    number: 3,
    id: 'station-3',
    stationName: 'Cheese Counter',
    ingredientName: 'Cheese',
    ingredientKey: 'cheese',
    processAreaCode: '2.2',
    processAreaName: 'Test Planning',
    unit: 'K2',
    pos: { x: 37, y: 85 },
    interactPoint: { x: 37, y: 71 },
  },
  {
    number: 4,
    id: 'station-4',
    stationName: 'Sauce & Quality Check',
    ingredientName: 'Sauce',
    ingredientKey: 'ketchup',
    processAreaCode: '2.3',
    processAreaName: 'Test Monitoring & Control',
    unit: 'K2',
    pos: { x: 63, y: 85 },
    interactPoint: { x: 63, y: 71 },
  },
  {
    number: 5,
    id: 'station-5',
    stationName: 'Bun Toaster',
    ingredientName: 'Toasted Bun',
    ingredientKey: 'bun_top',
    processAreaCode: '2.4',
    processAreaName: 'Test Design & Execution',
    unit: 'K3',
    pos: { x: 87, y: 66 },
    interactPoint: { x: 72, y: 66 },
  },
  {
    number: 6,
    id: 'station-6',
    stationName: 'Assembly & Packaging',
    ingredientName: 'Boxed Burger',
    ingredientKey: 'tray',
    processAreaCode: '2.5',
    processAreaName: 'Test Environment',
    unit: 'K3',
    pos: { x: 87, y: 34 },
    interactPoint: { x: 72, y: 34 },
  },
]

export const SERVICE_PASS_STATION: ServicePassStation = {
  id: 'service-pass',
  title: 'Service Pass · Customer Counter',
  subtitle: 'Serve Burger to Customer',
  pos: { x: 50, y: 12 },
  interactPoint: { x: 50, y: 26 },
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/** Moves the chef by `(dx, dy)` while enforcing solid perimeter counter collision bounds. */
export function resolveChefMove(pos: Point, dx: number, dy: number): Point {
  return {
    x: clamp(pos.x + dx, WALK_BOUNDS.minX, WALK_BOUNDS.maxX),
    y: clamp(pos.y + dy, WALK_BOUNDS.minY, WALK_BOUNDS.maxY),
  }
}

export function getStationStatus(
  stationNumber: number,
  currentOrderNumber: number,
  phase: GamePhase,
): StationStatus {
  if (phase === 'completed' || stationNumber < currentOrderNumber) return 'completed'
  if (stationNumber === currentOrderNumber) return 'active'
  return 'locked'
}

export function getServicePassStatus(phase: GamePhase): 'active' | 'locked' {
  return phase === 'completed' ? 'active' : 'locked'
}

export function distanceBetween(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

export type NearbyTarget =
  | { kind: 'station'; station: OverworldStation }
  | { kind: 'service-pass'; servicePass: ServicePassStation }

/** Returns the currently active station or Service Pass if the chef is within interaction range. */
export function findNearbyTarget(
  pos: Point,
  currentOrderNumber: number,
  phase: GamePhase,
): NearbyTarget | null {
  if (phase === 'completed') {
    const distToPass = distanceBetween(pos, SERVICE_PASS_STATION.interactPoint)
    const distToCenter = distanceBetween(pos, SERVICE_PASS_STATION.pos)
    if (Math.min(distToPass, distToCenter) <= INTERACTION_RADIUS) {
      return { kind: 'service-pass', servicePass: SERVICE_PASS_STATION }
    }
    return null
  }

  const active = OVERWORLD_STATIONS.find((s) => s.number === currentOrderNumber)
  if (!active) return null
  const dist = Math.min(
    distanceBetween(pos, active.interactPoint),
    distanceBetween(pos, active.pos),
  )
  return dist <= INTERACTION_RADIUS ? { kind: 'station', station: active } : null
}

/** Returns the stand-to-interact floor coordinate for the active station or Service Pass. */
export function getStationInteractPoint(currentOrderNumber: number, phase: GamePhase): Point {
  if (phase === 'completed') return SERVICE_PASS_STATION.interactPoint
  return (
    OVERWORLD_STATIONS.find((s) => s.number === currentOrderNumber)?.interactPoint ??
    DEFAULT_CHEF_POS
  )
}
