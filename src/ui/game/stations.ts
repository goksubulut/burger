import type { Unit } from '../../types/game'

export interface KitchenStationMeta {
  number: number
  code: string
  shortName: string
  fullName: string
  unit: Unit
}

/** Sequential 1–6 Kitchen Stations matching the 6 TMMi v2.0 Level 2 process areas. */
export const TMMI_STATIONS: readonly KitchenStationMeta[] = [
  { number: 1, code: '2.1', shortName: 'Policy', fullName: '2.1 Test Policy & Strategy', unit: 'K1' },
  { number: 2, code: '2.6', shortName: 'Habit', fullName: '2.6 Implementation & Habit', unit: 'K1' },
  { number: 3, code: '2.2', shortName: 'Planning', fullName: '2.2 Test Planning', unit: 'K2' },
  { number: 4, code: '2.3', shortName: 'Monitoring', fullName: '2.3 Test Monitoring & Control', unit: 'K2' },
  { number: 5, code: '2.4', shortName: 'Design & Exec', fullName: '2.4 Test Design & Execution', unit: 'K3' },
  { number: 6, code: '2.5', shortName: 'Environment', fullName: '2.5 Test Environment', unit: 'K3' },
]
