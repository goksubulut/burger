import type { Classification, GoalRating, RatingOption } from '../types/game'

export const VALID_CLASSIFICATIONS: ReadonlySet<Classification> = new Set([
  'burger',
  'grill',
  'trash',
])

export const VALID_GOAL_RATINGS: ReadonlySet<GoalRating> = new Set([
  'not-achieved',
  'partially-achieved',
  'largely-achieved',
  'fully-achieved',
])

/** Standard TMMi v2.0 achievement scale options presented in the rating phase. */
export const DEFAULT_RATING_OPTIONS: readonly RatingOption[] = [
  {
    value: 'not-achieved',
    label: 'Not Achieved',
    description: '0–15%: Little or no evidence of achievement of the defined goal.',
  },
  {
    value: 'partially-achieved',
    label: 'Partially Achieved',
    description: '15–50%: Some evidence of an approach to, and achievement of, the goal.',
  },
  {
    value: 'largely-achieved',
    label: 'Largely Achieved',
    description: '50–85%: Evidence of a systematic approach and significant achievement, with minor weaknesses.',
  },
  {
    value: 'fully-achieved',
    label: 'Fully Achieved',
    description: '85–100%: Evidence of a complete and systematic approach and full achievement of the goal.',
  },
]
