import type { CustomerMood } from '../assets'
import type { CustomerExpression } from '../../types/game'

/** Maps engine expressions to the approved customer portraits. */
export const customerPortrait: Record<CustomerExpression, CustomerMood> = {
  neutral: 'neutral',
  confused: 'thoughtful',
  skeptical: 'skeptical',
  happy: 'pleased',
  disappointed: 'disappointed',
}
