import type { AssessmentBreakdown, AssessmentKind, LearningObjective } from '../../storage'
import type { Unit } from '../../types/game'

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

interface RawSourceQuestion {
  id: string
  unit: Unit
  learningOutcome: LearningObjective
  prompt: string
  options: { id: string; text: string }[]
  correctOptionId: string
  explanation: string
  sourcePage?: string
}

const sourceQuestionFiles = import.meta.glob<RawSourceQuestion[]>(
  '../../data/source/questions.json',
  { eager: true, import: 'default' },
)
const rawSourceQuestions = Object.values(sourceQuestionFiles)[0] ?? []

/** Official team-authored TMMi v2.0 questions loaded from src/data/source/questions.json when present. */
export const OFFICIAL_QUESTIONS: AssessmentQuestion[] = rawSourceQuestions.map((q, index) => ({
  id: q.id,
  slot: index + 1,
  unit: q.unit,
  learningObjective: q.learningOutcome,
  prompt: q.prompt,
  options: q.options.map((opt) => ({ id: opt.id, label: opt.text })),
  correctOptionId: q.correctOptionId,
  explanation: q.explanation,
  sourcePage: q.sourcePage,
}))

export interface GradedAssessment {
  score: number
  total: number
  byObjective: Partial<Record<LearningObjective, AssessmentBreakdown>>
  byUnit: Partial<Record<Unit, AssessmentBreakdown>>
}

/**
 * PLACEHOLDER / DRAFT 24-question TMMi Level 2 pool (3 variants × 8 balanced slots).
 * Pure domain terminology (no kitchen/game-mechanic jargon) so pre-test & post-test
 * accurately measure TMMi Level 2 understanding. Replace with team-verified TMMi v2.0
 * items before pilot testing.
 */
export const ASSESSMENT_QUESTION_POOL: AssessmentQuestion[] = [
  /* -------------------- Slot 1: K1 · LO1 (2.1 Evidence) -------------------- */
  {
    id: 'k1-lo1-a',
    slot: 1,
    unit: 'K1',
    learningObjective: 'LO1',
    prompt: 'Which record best supports a TMMi Level 2 Test Policy goal (2.1) during an assessment?',
    options: [
      { id: 'a', label: 'A brief chat message saying "we care about quality"' },
      {
        id: 'b',
        label: 'A management-approved test policy defining organizational test objectives and principles',
      },
      { id: 'c', label: 'A list of UI color tokens used by frontend developers' },
      { id: 'd', label: 'A single developer’s personal unit-test checklist' },
    ],
    correctOptionId: 'b',
    explanation:
      'An approved test policy stating organizational test objectives and principles directly supports TMMi 2.1.',
  },
  {
    id: 'k1-lo1-b',
    slot: 1,
    unit: 'K1',
    learningObjective: 'LO1',
    prompt:
      'An organization has an unsigned draft test strategy with no stakeholder review or alignment to the test policy. How should an assessor treat this record for 2.1?',
    options: [
      { id: 'a', label: 'Strong supporting evidence on its own' },
      {
        id: 'b',
        label: 'Relevant but insufficient evidence — missing approval and alignment with the test policy',
      },
      { id: 'c', label: 'Completely irrelevant to test strategy' },
      { id: 'd', label: 'Proof that TMMi Level 2 is fully achieved' },
    ],
    correctOptionId: 'b',
    explanation:
      'An unapproved draft lacking policy alignment is related to 2.1 but insufficient without review and commitment.',
  },
  {
    id: 'k1-lo1-c',
    slot: 1,
    unit: 'K1',
    learningObjective: 'LO1',
    prompt:
      'Which artifact is irrelevant when evaluating whether a Test Strategy (2.1) has been established?',
    options: [
      { id: 'a', label: 'A generic test strategy outlining test levels, roles, and risk approach' },
      { id: 'b', label: 'Review minutes showing stakeholder agreement on test objectives' },
      { id: 'c', label: 'A company parking permit policy for office employees' },
      { id: 'd', label: 'A draft strategy document missing scope definitions' },
    ],
    correctOptionId: 'c',
    explanation:
      'An employee parking policy has no connection to testing objectives or strategy and is irrelevant evidence.',
  },

  /* -------------------- Slot 2: K1 · LO3 (2.6 Misconception) -------------------- */
  {
    id: 'k1-lo3-a',
    slot: 2,
    unit: 'K1',
    learningObjective: 'LO3',
    prompt:
      'A manager argues: "We wrote a test strategy once two years ago, so institutionalization (2.6) is fully achieved." What is the strongest evidence-based response?',
    options: [
      { id: 'a', label: 'Agree, because having any written strategy satisfies institutionalization' },
      {
        id: 'b',
        label: 'Point out that institutionalization requires consistent, ongoing execution and habit across projects',
      },
      { id: 'c', label: 'Ignore all policy records older than one sprint' },
      { id: 'd', label: 'Replace the strategy with bug counts from the latest release' },
    ],
    correctOptionId: 'b',
    explanation:
      'TMMi 2.6 focuses on repeatable habit and ongoing institutionalization, not a one-time document.',
  },
  {
    id: 'k1-lo3-b',
    slot: 2,
    unit: 'K1',
    learningObjective: 'LO3',
    prompt:
      'A lead claims: "Our senior tester always saves the release, so 2.6 Implementation and Habit is achieved." How should you respond?',
    options: [
      { id: 'a', label: 'Agree, because individual heroics prove organizational maturity' },
      {
        id: 'b',
        label: 'Explain that institutionalization requires repeatable team-wide practice supported by training and resources, not reliance on one person',
      },
      { id: 'c', label: 'Mark 2.6 as irrelevant to software testing' },
      { id: 'd', label: 'Remove the senior tester from future releases' },
    ],
    correctOptionId: 'b',
    explanation:
      'Institutionalization (2.6) ensures managed practices persist consistently across the team rather than depending on individuals.',
  },
  {
    id: 'k1-lo3-c',
    slot: 2,
    unit: 'K1',
    learningObjective: 'LO3',
    prompt:
      'A stakeholder says: "We had no major outages this month, so our testing practices are clearly institutionalized." Why is this reasoning flawed?',
    options: [
      { id: 'a', label: 'Because outages only happen in TMMi Level 1 organizations' },
      {
        id: 'b',
        label: 'A quiet month does not prove practices are planned, resourced, trained, and consistently followed across releases',
      },
      { id: 'c', label: 'Because institutionalization only measures automation speed' },
      { id: 'd', label: 'Because testing metrics should never be reviewed after release' },
    ],
    correctOptionId: 'b',
    explanation:
      'Outcome luck is not process institutionalization; 2.6 requires verifiable evidence of consistent resources, training, and adherence.',
  },

  /* -------------------- Slot 3: K2 · LO1 (2.2 Evidence) -------------------- */
  {
    id: 'k2-lo1-a',
    slot: 3,
    unit: 'K2',
    learningObjective: 'LO1',
    prompt:
      'You find a spreadsheet listing test tasks and dates, but it contains no product risk analysis or effort estimation basis. How should you evaluate it for Test Planning (2.2)?',
    options: [
      { id: 'a', label: 'Strong supporting evidence — dates alone prove complete test planning' },
      {
        id: 'b',
        label: 'Relevant but insufficient evidence — missing product risk basis and estimation rationale',
      },
      { id: 'c', label: 'Irrelevant artifact — schedules have nothing to do with test planning' },
      { id: 'd', label: 'Proof of full achievement — spreadsheets are always sufficient' },
    ],
    correctOptionId: 'b',
    explanation:
      'A task schedule without risk identification or estimation basis is related to 2.2 but insufficient on its own.',
  },
  {
    id: 'k2-lo1-b',
    slot: 3,
    unit: 'K2',
    learningObjective: 'LO1',
    prompt: 'Which record provides the strongest supporting evidence for Test Planning (2.2)?',
    options: [
      {
        id: 'a',
        label: 'A risk-based test plan with effort estimates, entry/exit criteria, and stakeholder sign-off',
      },
      { id: 'b', label: 'A marketing launch slide deck' },
      { id: 'c', label: 'An empty issue tracker board created on release morning' },
      { id: 'd', label: 'A single chat reaction on a calendar invite' },
    ],
    correctOptionId: 'a',
    explanation:
      'A documented plan covering product risks, estimates, criteria, and stakeholder commitment directly supports 2.2.',
  },
  {
    id: 'k2-lo1-c',
    slot: 3,
    unit: 'K2',
    learningObjective: 'LO1',
    prompt:
      'A release test plan defines product risks and test scope, but stakeholders never reviewed or committed to the resource schedule. How should it be classified for 2.2?',
    options: [
      { id: 'a', label: 'Irrelevant to Test Planning' },
      {
        id: 'b',
        label: 'Relevant but insufficient — stakeholder commitment to the plan is missing',
      },
      { id: 'c', label: 'Fully sufficient without any further evidence' },
      { id: 'd', label: 'Evidence of Test Environment verification only' },
    ],
    correctOptionId: 'b',
    explanation:
      'TMMi 2.2 explicitly includes obtaining stakeholder commitment to the test plan, not just drafting scope.',
  },

  /* -------------------- Slot 4: K2 · LO2 (Goal Rating) -------------------- */
  {
    id: 'k2-lo2-a',
    slot: 4,
    unit: 'K2',
    learningObjective: 'LO2',
    prompt:
      'When only 1 of 4 records strongly supports a goal and 2 related records are missing key details, which goal achievement rating is most defensible?',
    options: [
      { id: 'a', label: 'Fully Achieved' },
      { id: 'b', label: 'Partially Achieved' },
      { id: 'c', label: 'Not Applicable' },
      { id: 'd', label: 'Automatically Certified' },
    ],
    correctOptionId: 'b',
    explanation:
      'Partial supporting evidence paired with notable gaps aligns with Partially Achieved rather than Fully Achieved.',
  },
  {
    id: 'k2-lo2-b',
    slot: 4,
    unit: 'K2',
    learningObjective: 'LO2',
    prompt:
      'Suppose every record examined for a goal is either irrelevant or insufficient with major gaps. Which rating best reflects the evidence?',
    options: [
      { id: 'a', label: 'Fully Achieved' },
      { id: 'b', label: 'Largely Achieved' },
      { id: 'c', label: 'Not Achieved' },
      { id: 'd', label: 'Partially Certified' },
    ],
    correctOptionId: 'c',
    explanation:
      'Without meaningful supporting evidence demonstrating the practice, the goal cannot be rated above Not Achieved.',
  },
  {
    id: 'k2-lo2-c',
    slot: 4,
    unit: 'K2',
    learningObjective: 'LO2',
    prompt:
      'A team provides complete, consistent evidence covering every required practice of a goal, with no significant weaknesses. Which rating is appropriate?',
    options: [
      { id: 'a', label: 'Not Achieved' },
      { id: 'b', label: 'Partially Achieved' },
      { id: 'c', label: 'Fully Achieved' },
      { id: 'd', label: 'Unverified' },
    ],
    correctOptionId: 'c',
    explanation:
      'Complete and consistent supporting evidence with no notable weaknesses supports a Fully Achieved rating.',
  },

  /* -------------------- Slot 5: K2 · LO3 (2.3 Misconception) -------------------- */
  {
    id: 'k2-lo3-a',
    slot: 5,
    unit: 'K2',
    learningObjective: 'LO3',
    prompt:
      'A team tracks weekly pass/fail charts in Test Monitoring and Control (2.3) but never records corrective actions when tests fall behind. What is missing?',
    options: [
      { id: 'a', label: 'More colorful dashboard charts' },
      { id: 'b', label: 'Documented control actions taken in response to deviations' },
      { id: 'c', label: 'Removing failed tests from the report' },
      { id: 'd', label: 'Skipping monitoring until release day' },
    ],
    correctOptionId: 'b',
    explanation:
      'Monitoring without documented corrective/control actions leaves the "Control" side of 2.3 incomplete.',
  },
  {
    id: 'k2-lo3-b',
    slot: 5,
    unit: 'K2',
    learningObjective: 'LO3',
    prompt:
      'In Test Monitoring and Control (2.3), why is a status report that shows slippage plus a logged scope/schedule adjustment stronger than a status chart alone?',
    options: [
      {
        id: 'a',
        label: 'It demonstrates both tracking progress and taking managed corrective action',
      },
      { id: 'b', label: 'It hides defects from management' },
      { id: 'c', label: 'It eliminates the need for test environments' },
      { id: 'd', label: 'It replaces the test policy' },
    ],
    correctOptionId: 'a',
    explanation:
      '2.3 requires both monitoring actual progress/quality against plan and executing corrective control actions when needed.',
  },
  {
    id: 'k2-lo3-c',
    slot: 5,
    unit: 'K2',
    learningObjective: 'LO3',
    prompt:
      'A project lead says: "We discuss test delays verbally in stand-ups, so we don’t need to track exit criteria or corrective actions." Why does this fall short of 2.3?',
    options: [
      { id: 'a', label: 'Stand-ups are prohibited by TMMi Level 2' },
      {
        id: 'b',
        label: 'Verbal updates alone lack verifiable tracking against planned criteria and documented closure of corrective actions',
      },
      { id: 'c', label: 'Exit criteria only apply to unit testing' },
      { id: 'd', label: 'Monitoring only counts lines of code changed' },
    ],
    correctOptionId: 'b',
    explanation:
      'Managed monitoring and control requires visible tracking against planned criteria and recorded corrective actions through closure.',
  },

  /* -------------------- Slot 6: K3 · LO1 (2.4 Evidence) -------------------- */
  {
    id: 'k3-lo1-a',
    slot: 6,
    unit: 'K3',
    learningObjective: 'LO1',
    prompt:
      'Which artifact is irrelevant when evaluating Test Design and Execution (2.4)?',
    options: [
      {
        id: 'a',
        label: 'Test cases derived using equivalence partitioning and boundary value analysis',
      },
      { id: 'b', label: 'An execution log linking test runs to defect reports' },
      { id: 'c', label: 'An office catering invoice from the release-day retrospective' },
      { id: 'd', label: 'A draft test procedure missing expected results' },
    ],
    correctOptionId: 'c',
    explanation:
      'An office catering invoice has no connection to test design or execution and is irrelevant evidence.',
  },
  {
    id: 'k3-lo1-b',
    slot: 6,
    unit: 'K3',
    learningObjective: 'LO1',
    prompt:
      'A test case sheet lists input steps for checkout discounts but omits expected outputs and pass/fail criteria. How should an assessor classify it for 2.4?',
    options: [
      { id: 'a', label: 'Strong supporting evidence on its own' },
      {
        id: 'b',
        label: 'Relevant but insufficient evidence — missing expected results and pass/fail criteria',
      },
      { id: 'c', label: 'Completely irrelevant to test design' },
      { id: 'd', label: 'Proof of full test automation' },
    ],
    correctOptionId: 'b',
    explanation:
      'Test cases without expected results are related to 2.4 but insufficient to verify pass/fail outcomes consistently.',
  },
  {
    id: 'k3-lo1-c',
    slot: 6,
    unit: 'K3',
    learningObjective: 'LO1',
    prompt:
      'Which record best supports the Test Execution and Incident Management practices in 2.4?',
    options: [
      {
        id: 'a',
        label: 'A test execution log showing pass/fail outcomes linked to logged incident reports with reproduction steps',
      },
      { id: 'b', label: 'A screenshot of a clean desktop wallpaper' },
      { id: 'c', label: 'An informal note saying "tests looked okay yesterday"' },
      { id: 'd', label: 'A list of team vacation dates' },
    ],
    correctOptionId: 'a',
    explanation:
      'Traceable execution logs linked to structured incident reports directly demonstrate managed execution in 2.4.',
  },

  /* -------------------- Slot 7: K3 · LO2 (2.5 Goal Rating) -------------------- */
  {
    id: 'k3-lo2-a',
    slot: 7,
    unit: 'K3',
    learningObjective: 'LO2',
    prompt:
      'In Test Environment (2.5), an environment specification exists and intake verification checks are logged consistently before test execution. What does this indicate?',
    options: [
      { id: 'a', label: 'Strong supporting evidence toward Largely or Fully Achieved' },
      { id: 'b', label: 'Not Achieved, because intake checks slow down releases' },
      { id: 'c', label: 'Irrelevant evidence, because environments are only an IT topic' },
      { id: 'd', label: 'Insufficient evidence unless developers test directly in production' },
    ],
    correctOptionId: 'a',
    explanation:
      'Documented environment requirements plus consistent intake verification directly support TMMi 2.5 goals.',
  },
  {
    id: 'k3-lo2-b',
    slot: 7,
    unit: 'K3',
    learningObjective: 'LO2',
    prompt:
      'For Test Environment (2.5), the team has a clear environment spec and verified staging setup, with only a minor gap in anonymized test data refresh. Which rating fits best?',
    options: [
      { id: 'a', label: 'Not Achieved' },
      { id: 'b', label: 'Largely Achieved' },
      { id: 'c', label: 'Irrelevant' },
      { id: 'd', label: 'Not Applicable' },
    ],
    correctOptionId: 'b',
    explanation:
      'Strong core evidence with only a minor localized weakness corresponds to Largely Achieved.',
  },
  {
    id: 'k3-lo2-c',
    slot: 7,
    unit: 'K3',
    learningObjective: 'LO2',
    prompt:
      'In Test Environment (2.5), there is a written environment spec, but staging setup is unverified and test data is copied ad-hoc with frequent breaks. Which rating is most justified?',
    options: [
      { id: 'a', label: 'Fully Achieved' },
      { id: 'b', label: 'Partially Achieved' },
      { id: 'c', label: 'Automatically Certified' },
      { id: 'd', label: 'Irrelevant' },
    ],
    correctOptionId: 'b',
    explanation:
      'Having a specification while lacking reliable verification and managed test data reflects Partially Achieved.',
  },

  /* -------------------- Slot 8: K3 · LO3 (K3 Misconception) -------------------- */
  {
    id: 'k3-lo3-a',
    slot: 8,
    unit: 'K3',
    learningObjective: 'LO3',
    prompt:
      'Why is "we ran a few quick manual checks before deploying" insufficient to defend Test Design and Execution (2.4)?',
    options: [
      { id: 'a', label: 'Manual testing is forbidden by TMMi Level 2' },
      {
        id: 'b',
        label: 'Ad-hoc checks without structured test design, expected results, or execution records do not demonstrate managed test execution',
      },
      { id: 'c', label: 'TMMi only evaluates unit tests written by architects' },
      { id: 'd', label: 'Because bugs cannot be logged during manual testing' },
    ],
    correctOptionId: 'b',
    explanation:
      'TMMi 2.4 expects structured test design techniques, defined expected results, and traceable execution/incident logs.',
  },
  {
    id: 'k3-lo3-b',
    slot: 8,
    unit: 'K3',
    learningObjective: 'LO3',
    prompt:
      'A stakeholder says: "Staging works on my laptop, so we don’t need environment intake checks for 2.5." What is the strongest counter-argument?',
    options: [
      { id: 'a', label: 'Laptops cannot run web browsers' },
      {
        id: 'b',
        label: 'Without documented environment specifications and intake verification, tests produce unreliable results and miss configuration defects',
      },
      { id: 'c', label: 'TMMi Level 2 ignores test environments' },
      { id: 'd', label: 'Environment checks are only needed after production fails' },
    ],
    correctOptionId: 'b',
    explanation:
      'TMMi 2.5 emphasizes specifying, building, and verifying the test environment before execution so results are trustworthy.',
  },
  {
    id: 'k3-lo3-c',
    slot: 8,
    unit: 'K3',
    learningObjective: 'LO3',
    prompt:
      'A developer argues: "We fixed the bug directly in chat, so logging an incident report wastes time." How does this conflict with 2.4?',
    options: [
      { id: 'a', label: 'Chat tools cannot send screenshots' },
      {
        id: 'b',
        label: 'Without structured incident logging and tracking, teams lose defect traceability, root-cause visibility, and verification of fixes',
      },
      { id: 'c', label: 'Developers are not allowed to fix bugs during testing' },
      { id: 'd', label: 'TMMi 2.4 only applies after a product is retired' },
    ],
    correctOptionId: 'b',
    explanation:
      'Structured incident management in 2.4 ensures defects are recorded, prioritized, tracked, and verified cleanly.',
  },
]

const POOL_BY_ID = new Map(
  [...ASSESSMENT_QUESTION_POOL, ...OFFICIAL_QUESTIONS].map((q) => [q.id, q]),
)
const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8] as const

const FALLBACK_PRE_QUESTIONS: AssessmentQuestion[] = SLOTS.map(
  (slot) => ASSESSMENT_QUESTION_POOL.filter((q) => q.slot === slot)[0],
)

const FALLBACK_POST_QUESTIONS: AssessmentQuestion[] = SLOTS.map(
  (slot) => ASSESSMENT_QUESTION_POOL.filter((q) => q.slot === slot)[1],
)

/** Active default 8-question sets: uses official src/data/source/questions.json when available. */
export const PRE_TEST_QUESTIONS: AssessmentQuestion[] =
  OFFICIAL_QUESTIONS.length > 0 ? OFFICIAL_QUESTIONS : FALLBACK_PRE_QUESTIONS

export const POST_TEST_QUESTIONS: AssessmentQuestion[] =
  OFFICIAL_QUESTIONS.length > 0 ? OFFICIAL_QUESTIONS : FALLBACK_POST_QUESTIONS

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
 * Draws a balanced pair of 8-question Pre-test and Post-test sets.
 * When official TMMi v2.0 questions exist (src/data/source/questions.json), uses all 8 official
 * items in independently shuffled orders for pre-test and post-test; otherwise draws a
 * non-overlapping pair from the 24-question fallback pool.
 */
export function drawBalancedAssessmentPair(rng: () => number = Math.random): {
  preQuestionIds: string[]
  postQuestionIds: string[]
} {
  if (OFFICIAL_QUESTIONS.length > 0) {
    const ids = OFFICIAL_QUESTIONS.map((q) => q.id)
    return {
      preQuestionIds: shuffleWithRng(ids, rng),
      postQuestionIds: shuffleWithRng(ids, rng),
    }
  }

  const preQuestionIds: string[] = []
  const postQuestionIds: string[] = []

  for (const slot of SLOTS) {
    const variants = ASSESSMENT_QUESTION_POOL.filter((q) => q.slot === slot)
    const shuffled = shuffleWithRng(variants, rng)
    preQuestionIds.push(shuffled[0].id)
    postQuestionIds.push(shuffled[1].id)
  }

  return { preQuestionIds, postQuestionIds }
}

export function resolveQuestionsByIds(
  ids: readonly string[] | undefined,
  fallbackKind: AssessmentKind,
): AssessmentQuestion[] {
  if (!ids || ids.length === 0) return getQuestionsForKind(fallbackKind)
  const resolved = ids
    .map((id) => POOL_BY_ID.get(id))
    .filter((q): q is AssessmentQuestion => q !== undefined)
  return resolved.length > 0 ? resolved : getQuestionsForKind(fallbackKind)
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
