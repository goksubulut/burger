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
  /** Percentage position (0–100) of the counter equipment on the 2.5D top-down kitchen map. */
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

/** Walkable interior kitchen floor bounds (percentage coordinates inside the 2.5D kitchen map). */
export const WALK_BOUNDS = {
  minX: 23,
  maxX: 77,
  minY: 25,
  maxY: 75,
} as const

/** Solid collision bounds around the central wooden Prep Island (39%..61% × 42%..60% plus chef padding). */
export const ISLAND_BOUNDS = {
  minX: 36,
  maxX: 64,
  minY: 39,
  maxY: 63,
} as const

export const DEFAULT_CHEF_POS: Point = { x: 50, y: 31 }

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
    pos: { x: 10, y: 36 },
    interactPoint: { x: 25, y: 36 },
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
    pos: { x: 10, y: 66 },
    interactPoint: { x: 25, y: 66 },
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
    pos: { x: 36, y: 89 },
    interactPoint: { x: 36, y: 73 },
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
    pos: { x: 64, y: 89 },
    interactPoint: { x: 64, y: 73 },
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
    pos: { x: 90, y: 66 },
    interactPoint: { x: 75, y: 66 },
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
    pos: { x: 90, y: 36 },
    interactPoint: { x: 75, y: 36 },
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

/** Returns true strictly inside the central Prep Island collision box (on-edge contact is walkable). */
export function isInsideIsland(pos: Point): boolean {
  return (
    pos.x > ISLAND_BOUNDS.minX &&
    pos.x < ISLAND_BOUNDS.maxX &&
    pos.y > ISLAND_BOUNDS.minY &&
    pos.y < ISLAND_BOUNDS.maxY
  )
}

/**
 * Moves the chef by `(dx, dy)` while enforcing perimeter counter bounds and
 * axis-separated collision around the central Prep Island so diagonal movement slides smoothly.
 */
export function resolveChefMove(pos: Point, dx: number, dy: number): Point {
  const startY = clamp(pos.y, WALK_BOUNDS.minY, WALK_BOUNDS.maxY)
  let nextX = clamp(pos.x + dx, WALK_BOUNDS.minX, WALK_BOUNDS.maxX)

  if (isInsideIsland({ x: nextX, y: startY })) {
    if (dx > 0 && pos.x <= ISLAND_BOUNDS.minX) {
      nextX = ISLAND_BOUNDS.minX
    } else if (dx < 0 && pos.x >= ISLAND_BOUNDS.maxX) {
      nextX = ISLAND_BOUNDS.maxX
    } else {
      nextX = clamp(pos.x, WALK_BOUNDS.minX, WALK_BOUNDS.maxX)
    }
  }

  let nextY = clamp(pos.y + dy, WALK_BOUNDS.minY, WALK_BOUNDS.maxY)
  if (isInsideIsland({ x: nextX, y: nextY })) {
    if (dy > 0 && startY <= ISLAND_BOUNDS.minY) {
      nextY = ISLAND_BOUNDS.minY
    } else if (dy < 0 && startY >= ISLAND_BOUNDS.maxY) {
      nextY = ISLAND_BOUNDS.maxY
    } else {
      nextY = startY
    }
  }

  return { x: nextX, y: nextY }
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
