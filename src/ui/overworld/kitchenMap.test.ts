import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CHEF_POS,
  findNearbyTarget,
  getServicePassStatus,
  getStationInteractPoint,
  getStationStatus,
  ISLAND_BOUNDS,
  isInsideIsland,
  OVERWORLD_STATIONS,
  resolveChefMove,
  SERVICE_PASS_STATION,
  WALK_BOUNDS,
} from './kitchenMap'

describe('kitchenMap', () => {
  it('defines 6 sequential TMMi v2.0 stations in order 1..6', () => {
    expect(OVERWORLD_STATIONS.map((s) => s.number)).toEqual([1, 2, 3, 4, 5, 6])
    expect(OVERWORLD_STATIONS.map((s) => s.processAreaCode)).toEqual([
      '2.1',
      '2.6',
      '2.2',
      '2.3',
      '2.4',
      '2.5',
    ])
  })

  it('keeps default spawn and all interact points within WALK_BOUNDS and outside ISLAND_BOUNDS', () => {
    const points = [
      DEFAULT_CHEF_POS,
      ...OVERWORLD_STATIONS.map((s) => s.interactPoint),
      SERVICE_PASS_STATION.interactPoint,
    ]
    for (const pt of points) {
      expect(pt.x).toBeGreaterThanOrEqual(WALK_BOUNDS.minX)
      expect(pt.x).toBeLessThanOrEqual(WALK_BOUNDS.maxX)
      expect(pt.y).toBeGreaterThanOrEqual(WALK_BOUNDS.minY)
      expect(pt.y).toBeLessThanOrEqual(WALK_BOUNDS.maxY)
      expect(isInsideIsland(pt)).toBe(false)
    }
  })

  it('enforces solid perimeter counter collision bounds on WASD moves', () => {
    expect(resolveChefMove({ x: 28, y: 28 }, -200, -200)).toEqual({
      x: WALK_BOUNDS.minX,
      y: WALK_BOUNDS.minY,
    })
    expect(resolveChefMove({ x: 72, y: 72 }, 200, 200)).toEqual({
      x: WALK_BOUNDS.maxX,
      y: WALK_BOUNDS.maxY,
    })
    expect(resolveChefMove({ x: 28, y: 50 }, 4, -5)).toEqual({ x: 32, y: 45 })
  })

  it('stops flush at all four sides of the central Prep Island and slides along diagonal edges', () => {
    // From left -> hits ISLAND_BOUNDS.minX
    expect(resolveChefMove({ x: ISLAND_BOUNDS.minX - 2, y: 50 }, 10, 0)).toEqual({
      x: ISLAND_BOUNDS.minX,
      y: 50,
    })
    // From right -> hits ISLAND_BOUNDS.maxX
    expect(resolveChefMove({ x: ISLAND_BOUNDS.maxX + 2, y: 50 }, -10, 0)).toEqual({
      x: ISLAND_BOUNDS.maxX,
      y: 50,
    })
    // From top -> hits ISLAND_BOUNDS.minY
    expect(resolveChefMove({ x: 50, y: ISLAND_BOUNDS.minY - 2 }, 0, 10)).toEqual({
      x: 50,
      y: ISLAND_BOUNDS.minY,
    })
    // From bottom -> hits ISLAND_BOUNDS.maxY
    expect(resolveChefMove({ x: 50, y: ISLAND_BOUNDS.maxY + 2 }, 0, -10)).toEqual({
      x: 50,
      y: ISLAND_BOUNDS.maxY,
    })
    // Diagonal slide along the top edge of the island
    expect(resolveChefMove({ x: 45, y: ISLAND_BOUNDS.minY }, 4, 3)).toEqual({
      x: 49,
      y: ISLAND_BOUNDS.minY,
    })
  })

  it('marks stations as completed, active, or locked sequentially and unlocks Service Pass only after 6', () => {
    expect(getStationStatus(1, 3, 'classify')).toBe('completed')
    expect(getStationStatus(2, 3, 'classify')).toBe('completed')
    expect(getStationStatus(3, 3, 'classify')).toBe('active')
    expect(getStationStatus(4, 3, 'classify')).toBe('locked')
    expect(getServicePassStatus('classify')).toBe('locked')

    expect(getStationStatus(6, 6, 'completed')).toBe('completed')
    expect(getServicePassStatus('completed')).toBe('active')
  })

  it('detects nearby active station or unlocked Service Pass within interaction radius', () => {
    expect(findNearbyTarget(DEFAULT_CHEF_POS, 1, 'classify')).toBeNull()

    const s1Point = getStationInteractPoint(1, 'classify')
    const nearby1 = findNearbyTarget(s1Point, 1, 'classify')
    expect(nearby1?.kind).toBe('station')
    if (nearby1?.kind === 'station') {
      expect(nearby1.station.number).toBe(1)
    }

    const passNearby = findNearbyTarget(SERVICE_PASS_STATION.interactPoint, 6, 'completed')
    expect(passNearby?.kind).toBe('service-pass')
  })
})
