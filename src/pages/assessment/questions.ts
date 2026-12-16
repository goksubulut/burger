import type { AssessmentBreakdown, AssessmentKind, LearningObjective } from '../../storage'
import type { Unit } from '../../types/game'
import teamQuestions from '../../data/source/questions.json'

export interface AssessmentOption {
  id: string
  label: string
}

export interface AssessmentQuestion {
  id: string
  /** Balanced blueprint slot (1..8) so pre-test and post-test stay comparable across runs. */
  slot: number
  unit: Unit
  learningObjective: LearningObjective
  prompt: string
  options: AssessmentOption[]
  /** Never rendered while taking the test; used only during grading and results review. */
  correctOptionId: string
  explanation: string
  /** Optional TMMi v2.0 reference shown in Results answer review. */
  sourcePage?: string
}

export interface GradedAssessment {
  score: number
  total: number
  byObjective: Partial<Record<LearningObjective, AssessmentBreakdown>>
  byUnit: Partial<Record<Unit, AssessmentBreakdown>>
}

interface SourceQuestion {
  id: string
  unit: Unit
  learningOutcome: LearningObjective
  sourcePage?: string
  prompt: string
  options: { id: string; text: string }[]
  correctOptionId: string
  explanation: string
}

/**
 * The pre-test and post-test are not taken during the game, so the learner has not
 * met the kitchen terms yet. The team's file glosses some choices with them
 * ("valid evidence (Burger)"); those glosses are dropped here, the TMMi wording stays.
 */
const stripGameTerms = (text: string) =>
  text.replace(/\s*\((?:Burger|Discard|Back to Grill)\)/g, '').replace(/\s+([?.,])/g, '$1')

/**
 * The team's 8 pre-/post-test questions (src/data/source/questions.json), mapped to
 * learning outcomes LO1–LO3 and to TMMi v2.0 pages. The same 8 questions are used
 * for the pre-test and the post-test, so the learning gain is measured on one set
 * with one answer key.
 */
export const ASSESSMENT_QUESTION_POOL: AssessmentQuestion[] = (teamQuestions as SourceQuestion[]).map(
  (q, index) => ({
    id: q.id,
    slot: index + 1,
    unit: q.unit,
    learningObjective: q.learningOutcome,
    prompt: stripGameTerms(q.prompt),
    options: q.options.map((o) => ({ id: o.id, label: stripGameTerms(o.text) })),
    correctOptionId: q.correctOptionId,
    explanation: q.explanation,
    sourcePage: q.sourcePage,
  }),
)

const POOL_BY_ID = new Map(ASSESSMENT_QUESTION_POOL.map((q) => [q.id, q]))
/** Pre-test and post-test use the same 8 questions, in the same order. */
export const PRE_TEST_QUESTIONS: AssessmentQuestion[] = ASSESSMENT_QUESTION_POOL
export const POST_TEST_QUESTIONS: AssessmentQuestion[] = ASSESSMENT_QUESTION_POOL

function createSeededRng(seed: string): () => number {
  let state = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    state ^= seed.charCodeAt(i)
    state = Math.imul(state, 16777619)
  }
  let a = state >>> 0 || 1
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy
}

/**
 * Returns the question ids stored with a new session. Both tests get the full set;
 * only the option order differs (see resolveQuestionsByIds and its seed).
 */
export function drawBalancedAssessmentPair(): {
  preQuestionIds: string[]
  postQuestionIds: string[]
} {
  const ids = ASSESSMENT_QUESTION_POOL.map((q) => q.id)
  return { preQuestionIds: [...ids], postQuestionIds: [...ids] }
}

export function resolveQuestionsByIds(
  ids: readonly string[] | undefined,
  fallbackKind: AssessmentKind,
  seed?: string,
): AssessmentQuestion[] {
  const base =
    !ids || ids.length === 0
      ? getQuestionsForKind(fallbackKind)
      : (() => {
          const resolved = ids
            .map((id) => POOL_BY_ID.get(id))
            .filter((q): q is AssessmentQuestion => q !== undefined)
          return resolved.length > 0 ? resolved : getQuestionsForKind(fallbackKind)
        })()

  if (!seed) return base
  return base.map((q) => ({
    ...q,
    options: shuffleWithRng(q.options, createSeededRng(`${seed}:${q.id}`)),
  }))
}

export function getQuestionsForKind(kind: AssessmentKind): AssessmentQuestion[] {
  return kind === 'pre-test' ? PRE_TEST_QUESTIONS : POST_TEST_QUESTIONS
}

export function gradeAssessment(
  questions: readonly AssessmentQuestion[],
  answers: Readonly<Record<string, string>>,
): GradedAssessment {
  let score = 0
  const byObjective: Partial<Record<LearningObjective, AssessmentBreakdown>> = {}
  const byUnit: Partial<Record<Unit, AssessmentBreakdown>> = {}

  for (const question of questions) {
    const isCorrect = answers[question.id] === question.correctOptionId
    if (isCorrect) score += 1

    const objEntry = byObjective[question.learningObjective] ?? { correct: 0, total: 0 }
    byObjective[question.learningObjective] = {
      correct: objEntry.correct + (isCorrect ? 1 : 0),
      total: objEntry.total + 1,
    }

    const unitEntry = byUnit[question.unit] ?? { correct: 0, total: 0 }
    byUnit[question.unit] = {
      correct: unitEntry.correct + (isCorrect ? 1 : 0),
      total: unitEntry.total + 1,
    }
  }

  return {
    score,
    total: questions.length,
    byObjective,
    byUnit,
  }
}
