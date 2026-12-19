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

/** Standard TMMi v2.0 / TAMAR achievement scale options presented in the rating phase. */
export const DEFAULT_RATING_OPTIONS: readonly RatingOption[] = [
  {
    value: 'not-achieved',
    label: 'Not Achieved',
    description: 'Little or no evidence of achievement (0–25%).',
  },
  {
    value: 'partially-achieved',
    label: 'Partially Achieved',
    description: 'Some achievement, with major gaps (>25–60%).',
  },
  {
    value: 'largely-achieved',
    label: 'Largely Achieved',
    description: 'Significant achievement with minor weaknesses (>60–85%).',
  },
  {
    value: 'fully-achieved',
    label: 'Fully Achieved',
    description: 'Consistent, convincing evidence of full achievement (>85–100%).',
  },
]
