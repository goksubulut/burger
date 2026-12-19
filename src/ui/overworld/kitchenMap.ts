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
  /** Percentage position (0–100) of the station's center on the 2.5D kitchen map. */
  pos: Point
  /** Sprite box (percent of the map), from the 1920 × 1200 layout. */
  box: Box
  /** Percentage position (0–100) inside the walkable floor where the chef stands to interact. */
  interactPoint: Point
}

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** Kitchen art is laid out on a 1920 × 1200 canvas; the map scales it uniformly. */
export const MAP_WIDTH = 1920
export const MAP_HEIGHT = 1200

/** Converts layout pixels (top-left box) into map percentages. */
export function toBox(x: number, y: number, w: number, h: number): Box {
  return { x: (x / MAP_WIDTH) * 100, y: (y / MAP_HEIGHT) * 100, w: (w / MAP_WIDTH) * 100, h: (h / MAP_HEIGHT) * 100 }
}

/** Absolute-position style for a sprite box. */
export function boxStyle(box: Box): { left: string; top: string; width: string; height: string } {
  return { left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }
}

/** Converts a layout pixel point into map percentages. */
export function toPoint(x: number, y: number): Point {
  return { x: round((x / MAP_WIDTH) * 100), y: round((y / MAP_HEIGHT) * 100) }
}

function round(n: number) {
  return Math.round(n * 100) / 100
}

function stationBox(x: number, y: number): { box: Box; pos: Point } {
  return { box: toBox(x, y, 260, 160), pos: toPoint(x + 130, y + 80) }
}

export interface ServicePassStation {
  id: 'service-pass'
  title: string
  subtitle: string
  pos: Point
  interactPoint: Point
}

/** Walkable floor bounds for the chef's feet (percent of the map), clear of the wall and edge stations. */
export const WALK_BOUNDS = {
  minX: 21,
  maxX: 79,
  minY: 28.5,
  maxY: 80,
} as const

/** Island footprint for the chef's feet: the island art spans 39–61% × 42–60%; feet may pass behind its top edge. */
export const ISLAND_BOUNDS = {
  minX: 37.5,
  maxX: 62.5,
  minY: 47,
  maxY: 62.5,
} as const

/** Island sprite box (layout.json: 750, 504, 420 × 220). */
export const ISLAND_BOX = toBox(750, 504, 420, 220)

/** Service pass sprite box and the three customers standing behind its window. */
export const SERVICE_PASS_BOX = toBox(556, 55, 720, 208)
export const CUSTOMER_BOXES = [toBox(638, 90, 150, 165), toBox(845, 90, 150, 165), toBox(1052, 90, 150, 165)]

/** Chef sprite size (144 × 144 at 2x), drawn with its feet at the chef position. */
export const CHEF_SIZE = { w: (144 / MAP_WIDTH) * 100, h: (144 / MAP_HEIGHT) * 100 }

export const DEFAULT_CHEF_POS: Point = toPoint(960, 445)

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
    ...stationBox(85, 352),
    interactPoint: toPoint(405, 460),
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
    ...stationBox(85, 712),
    interactPoint: toPoint(405, 820),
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
    ...stationBox(561, 984),
    interactPoint: toPoint(691, 945),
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
    ...stationBox(1098, 984),
    interactPoint: toPoint(1228, 945),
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
    ...stationBox(1575, 712),
    interactPoint: toPoint(1515, 820),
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
    ...stationBox(1575, 352),
    interactPoint: toPoint(1515, 460),
  },
]

export const SERVICE_PASS_STATION: ServicePassStation = {
  id: 'service-pass',
  title: 'Service Pass · Customer Counter',
  subtitle: 'Serve Burger to Customer',
  pos: toPoint(916, 160),
  interactPoint: toPoint(916, 350),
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
