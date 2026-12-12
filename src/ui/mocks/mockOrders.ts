import type { OrderContent, RatingOption } from '../../types/game'

/**
 * PLACEHOLDER data for UI development only.
 * Not academic content: real orders come from src/data/orders (Zeynep).
 */

const placeholderRef = { reference: 'TMMi v2.0 — placeholder reference', sourcePage: 0 }

function mockEvidence(
  id: string,
  ingredient: string,
  classification: 'burger' | 'grill' | 'trash',
  missingInfoId?: string,
) {
  return {
    id,
    title: `Mock evidence ${id}`,
    text: `Placeholder text for evidence ${id}. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore.`,
    documentType: 'Mock document',
    ingredient,
    expert: {
      classification,
      missingInfoId,
      explanation: `Placeholder expert explanation for ${id}.`,
      ...placeholderRef,
    },
  }
}

const missingInfoOptions = [
  { id: 'mi-1', label: 'Placeholder missing info A' },
  { id: 'mi-2', label: 'Placeholder missing info B' },
  { id: 'mi-3', label: 'Placeholder missing info C' },
]

function mockOrder(n: number, unit: 'K1' | 'K2' | 'K3', evidenceCount: 3 | 4): OrderContent {
  const ids = Array.from({ length: evidenceCount }, (_, i) => `E${n}${i + 1}`)
  const classes = (['burger', 'grill', 'trash', 'burger'] as const).slice(0, evidenceCount)
  const ingredients = ['patty', 'lettuce', 'tomato', 'cheese']
  return {
    orderId: `mock-${n}`,
    unit,
    processArea: `Mock process area ${n}`,
    burgerName: `Mock Burger ${n}`,
    goal: `Mock specific goal ${n}`,
    description: 'Placeholder order description.',
    recipe: {
      processAreaDescription: 'Placeholder process area description.',
      goalDescription: 'Placeholder goal description.',
      keyConcepts: ['Concept A', 'Concept B', 'Concept C'],
    },
    evidence: ids.map((id, i) =>
      mockEvidence(id, ingredients[i], classes[i], classes[i] === 'grill' ? 'mi-2' : undefined),
    ),
    missingInfoOptions,
    rating: { expert: 'partially-achieved', explanation: 'Placeholder rating explanation.', ...placeholderRef },
    objection: {
      customerLine: 'Placeholder objection: are you sure about this?',
      evidenceOptionIds: ids,
      justifications: [
        { id: 'j-1', label: 'Placeholder justification 1' },
        { id: 'j-2', label: 'Placeholder justification 2' },
        { id: 'j-3', label: 'Placeholder justification 3' },
      ],
      expert: {
        evidenceId: ids[0],
        justificationId: 'j-1',
        explanation: 'Placeholder objection explanation.',
        replyCorrect: 'Placeholder reply: fair enough!',
        replyIncorrect: 'Placeholder reply: hmm, not convinced.',
      },
    },
    hints: ['Placeholder hint: re-read the recipe card.'],
  }
}

export const mockOrders: OrderContent[] = [
  mockOrder(1, 'K1', 4),
  mockOrder(2, 'K1', 3),
  mockOrder(3, 'K2', 4),
  mockOrder(4, 'K2', 3),
  mockOrder(5, 'K3', 3),
  mockOrder(6, 'K3', 3),
]

export const mockRatingOptions: RatingOption[] = [
  { value: 'not-achieved', label: 'Not Achieved', description: 'Placeholder description.' },
  { value: 'partially-achieved', label: 'Partially Achieved', description: 'Placeholder description.' },
  { value: 'largely-achieved', label: 'Largely Achieved', description: 'Placeholder description.' },
  { value: 'fully-achieved', label: 'Fully Achieved', description: 'Placeholder description.' },
]
