import type { Classification, GoalRating } from '../../types/game'

export const classificationLabel: Record<Classification, string> = {
  burger: 'Add to Burger',
  grill: 'Back to Grill',
  trash: 'Discard',
}

export const classificationShort: Record<Classification, string> = {
  burger: 'Supporting',
  grill: 'Insufficient',
  trash: 'Irrelevant',
}

export const ratingLabel: Record<GoalRating, string> = {
  'not-achieved': 'Not Achieved',
  'partially-achieved': 'Partially Achieved',
  'largely-achieved': 'Largely Achieved',
  'fully-achieved': 'Fully Achieved',
}
