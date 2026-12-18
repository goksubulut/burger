import type { GoalRating, OrderContent, RatingOption } from '../types/game'

/**
 * Maps the team's content file (src/data/source/orders.json) to the game contract.
 * Returns an empty list while the file has not been added.
 */
const files = import.meta.glob('./source/orders.json', { eager: true, import: 'default' })
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const source = (Object.values(files)[0] ?? []) as any[]

const ingredients = ['patty', 'cheese', 'tomato', 'lettuce']
const burgers = ['Policy Classic', 'Habit Double', 'Commitment Melt', 'Control Stack', 'Edge Case Deluxe', 'Sandbox Special']
const STAKEHOLDER_ROLES: Record<string, string> = {
  'order-01': 'Executive Sponsor',
  'order-02': 'Operations Lead',
  'order-03': 'Product Manager',
  'order-04': 'Release Lead',
  'order-05': 'Engineering Lead',
  'order-06': 'Infrastructure Lead',
}
const toRating = (value: string) => value.replace('_', '-') as GoalRating

const rotate = <T,>(items: T[], by: number): T[] => {
  if (items.length <= 1) return items
  const offset = by % items.length
  return [...items.slice(offset), ...items.slice(0, offset)]
}

export const orders: OrderContent[] = source.map((o, i) => {
  // MR4: every piece of feedback names the process area, goal, practices and page.
  const practiceCodes = (o.practices ?? []).map((p: string) => p.split(' ')[0]).join(', ')
  const ref = {
    reference: `TMMi v2.0, ${o.processArea}, ${o.goal}${practiceCodes ? ` (${practiceCodes})` : ''}`,
    sourcePage: Number(/G\d \(pp?\. (\d+)/.exec(o.sourcePage)?.[1] ?? 0),
  }
  const options = o.objection.reasoningOptions.map((r: { id: string; text: string }) => ({ id: r.id, label: r.text }))
  const evidence = o.evidence.map((e: any, j: number) => ({ // eslint-disable-line @typescript-eslint/no-explicit-any
    id: e.id,
    title: e.title,
    text: `${e.date} · ${e.author}\n${e.text}`,
    documentType: e.recordType,
    ingredient: ingredients[(i + j) % ingredients.length],
    expert: {
      classification: e.correctClass === 'discard' ? 'trash' : e.correctClass,
      missingInfoId: e.correctMissingInfoId,
      explanation: e.rationale,
      ...ref,
    },
  }))
  const missingInfoOptions = o.evidence.flatMap((e: any) => // eslint-disable-line @typescript-eslint/no-explicit-any
    (e.missingInfoOptions ?? []).map((m: { id: string; text: string }) => ({ id: m.id, label: m.text })),
  )

  return {
    orderId: o.orderId,
    unit: o.unit,
    processArea: o.processArea,
    burgerName: burgers[i],
    goal: o.goal,
    description: o.recipe.focus,
    recipe: {
      processAreaDescription: o.recipe.purpose,
      goalDescription: o.recipe.focus,
      keyConcepts: [
        ...o.recipe.checklist,
        ...(o.practices?.length ? [`Practices: ${o.practices.join('; ')}`] : []),
        `Other goals: ${o.recipe.otherGoals.join('; ')}`,
      ],
    },
    evidence: rotate(evidence, i + 1),
    // One rotated list per order, so option position never reveals which card belongs in the grill.
    missingInfoOptions: rotate(missingInfoOptions, i + 1),
    rating: { expert: toRating(o.rating), explanation: o.feedback.ratingRationale, ...ref },
    objection: {
      customerLine: o.objection.prompt,
      stakeholderRole: STAKEHOLDER_ROLES[o.orderId] ?? 'Company Stakeholder',
      evidenceOptionIds: o.evidence.map((e: { id: string }) => e.id),
      justifications: rotate(options, i + 1),
      expert: {
        evidenceId: o.objection.correctEvidenceId,
        justificationId: o.objection.correctReasoningId,
        explanation: `${o.feedback.objectionRationale} Common misconception: ${o.objection.misconception}`,
        replyCorrect: 'Fair enough, chef. The records back you up.',
        replyIncorrect: 'Hmm, I’m not convinced. Check the records again.',
      },
    },
    hints: [o.hint],
  }
})

export const ratingOptions: RatingOption[] = [
  { value: 'not-achieved', label: 'Not Achieved', description: 'Little or no evidence of achievement (0–25%).' },
  { value: 'partially-achieved', label: 'Partially Achieved', description: 'Some achievement, with major gaps (>25–60%).' },
  { value: 'largely-achieved', label: 'Largely Achieved', description: 'Significant achievement with minor weaknesses (>60–85%).' },
  { value: 'fully-achieved', label: 'Fully Achieved', description: 'Consistent, convincing evidence of full achievement (>85–100%).' },
]

export const learningOutcomes = {
  LO1: 'Classify evidence against a given TMMi goal.',
  LO2: 'Evaluate how far a goal is achieved, based on evidence.',
  LO3: 'Answer a common misconception with fitting evidence and reasoning.',
}