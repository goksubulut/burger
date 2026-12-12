import type { IconName } from '../assets'
import type { Classification } from '../../types/game'

export interface ZoneInfo {
  id: Classification
  icon: IconName
  action: string
  title: string
  hint: string
}

/** Copy follows the approved English terminology. */
export const zones: ZoneInfo[] = [
  { id: 'burger', icon: 'burger', action: 'Add to Burger', title: 'Strong evidence', hint: 'Shows achievement or a gap on its own.' },
  { id: 'grill', icon: 'grill', action: 'Back to Grill', title: 'Insufficient evidence', hint: 'Relevant, but not enough on its own.' },
  { id: 'trash', icon: 'trash', action: 'Discard', title: 'Irrelevant evidence', hint: 'Not related to this goal.' },
]
