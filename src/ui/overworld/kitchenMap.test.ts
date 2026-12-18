import { describe, expect, it } from 'vitest'
import {
  DEFAULT_CHEF_POS,
  findNearbyTarget,
  getServicePassStatus,
  getStationInteractPoint,
  getStationStatus,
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

  it('enforces solid perimeter counter collision bounds on WASD moves', () => {
    expect(resolveChefMove(DEFAULT_CHEF_POS, -200, -200)).toEqual({
      x: WALK_BOUNDS.minX,
      y: WALK_BOUNDS.minY,
    })
    expect(resolveChefMove(DEFAULT_CHEF_POS, 200, 200)).toEqual({
      x: WALK_BOUNDS.maxX,
      y: WALK_BOUNDS.maxY,
    })
    expect(resolveChefMove({ x: 50, y: 50 }, 5, -5)).toEqual({ x: 55, y: 45 })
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
