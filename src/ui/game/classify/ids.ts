import type { Classification } from '../../../types/game'

export type DropTarget = Classification | 'tray'

export const TRAY_ID = 'tray'
export const zoneId = (c: Classification) => `zone:${c}`

export function parseTarget(id: string | number | undefined): DropTarget | null {
  if (id === TRAY_ID) return 'tray'
  if (typeof id === 'string' && id.startsWith('zone:')) return id.slice(5) as Classification
  return null
}
