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

const STAGE_HINTS: Record<string, { rate: string; defend: string }> = {
  'order-01': {
    rate: 'TAMAR Check: A goal with zero approved, communicated supporting evidence stays in the 0–15% band rather than Partial credit.',
    defend: 'Stakeholder Clue: Look for the record showing why an unapproved local file without test-specific objectives fails official policy criteria.',
  },
  'order-02': {
    rate: 'TAMAR Check: Separate strong organizational infrastructure from isolated gaps—minor missing metrics sit in >50–85%, not total failure.',
    defend: 'Stakeholder Clue: Pick the concrete infrastructure evidence (training/tools/budget) that still stands despite the release incident.',
  },
  'order-03': {
    rate: 'TAMAR Check: A plan exists early on, but an unreviewed mid-week scope change is a major commitment gap—weigh Partial (>15–50%) vs. Largely.',
    defend: 'Stakeholder Clue: Point to the record of the mid-sprint addition where stakeholders never reviewed or re-baselined workload and schedule.',
  },
  'order-04': {
    rate: 'TAMAR Check: Monitoring occurred without documented corrective actions tracked to closure—compare Partial (>15–50%) against Largely (>50–85%).',
    defend: 'Stakeholder Clue: Cite the record showing issues were noted verbally without assigned owners, root-cause fixes, or closure verification.',
  },
  'order-05': {
    rate: 'TAMAR Check: Some happy-path execution exists, but missing boundary/stacking test design is a significant gap—weigh the >15–50% band.',
    defend: 'Stakeholder Clue: Select the evidence highlighting that high-risk coupon combinations and error paths lacked systematic test design.',
  },
  'order-06': {
    rate: 'TAMAR Check: Running hardware alone is not managed control—check whether almost every environment management practice lacks supporting evidence (0–15%).',
    defend: 'Stakeholder Clue: Pick the record showing shared staging data, configuration, or booking collisions rather than mere server uptime.',
  },
}

const DEFAULT_STAGE_HINT = {
  rate: 'TAMAR Check: Count strong supporting cards versus missing/insufficient gaps and match the official 0–15%, >15–50%, >50–85%, or >85–100% band.',
  defend: 'Stakeholder Clue: Choose the concrete record that directly contradicts the stakeholder’s assumption, paired with TMMi reasoning.',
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
    hints: [
      o.hint,
      (STAGE_HINTS[o.orderId] ?? DEFAULT_STAGE_HINT).rate,
      (STAGE_HINTS[o.orderId] ?? DEFAULT_STAGE_HINT).defend,
    ],
  }
})

export const ratingOptions: RatingOption[] = [
  { value: 'not-achieved', label: 'Not Achieved', description: 'Little or no evidence of achievement (0–15%).' },
  { value: 'partially-achieved', label: 'Partially Achieved', description: 'Some achievement, with major gaps (>15–50%).' },
  { value: 'largely-achieved', label: 'Largely Achieved', description: 'Significant achievement with minor weaknesses (>50–85%).' },
  { value: 'fully-achieved', label: 'Fully Achieved', description: 'Consistent, convincing evidence of full achievement (>85–100%).' },
]

export const learningOutcomes = {
  LO1: 'Classify evidence against a given TMMi goal.',
  LO2: 'Evaluate how far a goal is achieved, based on evidence.',
  LO3: 'Answer a common misconception with fitting evidence and reasoning.',
}