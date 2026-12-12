import type { AssessmentBreakdown, AssessmentKind, LearningObjective } from '../../storage'
import type { Unit } from '../../types/game'

export interface AssessmentOption {
  id: string
  label: string
}

export interface AssessmentQuestion {
  id: string
  unit: Unit
  learningObjective: LearningObjective
  prompt: string
  options: AssessmentOption[]
  /** Never rendered while taking the test; used only during grading and results review. */
  correctOptionId: string
  explanation: string
}

export interface GradedAssessment {
  score: number
  total: number
  byObjective: Partial<Record<LearningObjective, AssessmentBreakdown>>
  byUnit: Partial<Record<Unit, AssessmentBreakdown>>
}

/**
 * PLACEHOLDER / DRAFT 8-question Pre-test mapped to LO1–LO3 and K1–K3.
 * Replace with team-reviewed academic items aligned to TMMi v2.0 before pilot testing.
 */
export const PRE_TEST_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'pre-1',
    unit: 'K1',
    learningObjective: 'LO1',
    prompt:
      'Which record best supports a TMMi Level 2 Test Policy goal during an audit?',
    options: [
      { id: 'a', label: 'A brief chat message saying "we care about quality"' },
      { id: 'b', label: 'A management-approved test policy document defining test objectives and principles' },
      { id: 'c', label: 'A list of UI color tokens used by frontend developers' },
      { id: 'd', label: 'A single developer’s personal unit-test checklist' },
    ],
    correctOptionId: 'b',
    explanation:
      'An approved test policy stating organizational test objectives and principles directly supports TMMi 2.1.',
  },
  {
    id: 'pre-2',
    unit: 'K1',
    learningObjective: 'LO3',
    prompt:
      'A manager argues: "We wrote a test strategy once two years ago, so institutionalization (2.6) is fully achieved." What is the best evidence-based response?',
    options: [
      { id: 'a', label: 'Agree, because having any written strategy satisfies institutionalization' },
      { id: 'b', label: 'Point out that institutionalization requires consistent, ongoing execution and habit across projects' },
      { id: 'c', label: 'Discard all policy records because they are older than one sprint' },
      { id: 'd', label: 'Replace the strategy with bug counts from the latest release' },
    ],
    correctOptionId: 'b',
    explanation:
      'TMMi 2.6 focuses on repeatable habit and ongoing institutionalization, not a one-time document.',
  },
  {
    id: 'pre-3',
    unit: 'K2',
    learningObjective: 'LO1',
    prompt:
      'You find a spreadsheet listing test tasks and dates, but it contains no product risk analysis or effort estimation basis. How should you classify it for Test Planning (2.2)?',
    options: [
      { id: 'a', label: 'Supporting (Add to Burger) — dates alone prove complete test planning' },
      { id: 'b', label: 'Insufficient (Back to Grill) — relevant to planning, but missing risk basis and estimation rationale' },
      { id: 'c', label: 'Irrelevant (Discard) — schedules have nothing to do with test planning' },
      { id: 'd', label: 'Fully Achieved — spreadsheets are always sufficient evidence' },
    ],
    correctOptionId: 'b',
    explanation:
      'A task schedule without risk identification or estimation basis is related but insufficient on its own.',
  },
  {
    id: 'pre-4',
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
    id: 'pre-5',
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
    id: 'pre-6',
    unit: 'K3',
    learningObjective: 'LO1',
    prompt:
      'Which artifact is irrelevant (Discard) when evaluating Test Design and Execution (2.4)?',
    options: [
      { id: 'a', label: 'Test cases derived using equivalence partitioning and boundary value analysis' },
      { id: 'b', label: 'An execution log linking test runs to defect reports' },
      { id: 'c', label: 'An office catering invoice from the release-day retrospective' },
      { id: 'd', label: 'A draft test procedure missing expected results' },
    ],
    correctOptionId: 'c',
    explanation:
      'An office catering invoice has no connection to test design or execution and belongs in Discard.',
  },
  {
    id: 'pre-7',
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
    id: 'pre-8',
    unit: 'K3',
    learningObjective: 'LO3',
    prompt:
      'Why is "we ran a few quick manual checks before deploying" insufficient to defend Test Design and Execution (2.4)?',
    options: [
      { id: 'a', label: 'Manual testing is forbidden by TMMi Level 2' },
      { id: 'b', label: 'Ad-hoc checks without structured test design, expected results, or execution records do not demonstrate managed test execution' },
      { id: 'c', label: 'TMMi only evaluates unit tests written by architects' },
      { id: 'd', label: 'Because bugs cannot be logged during manual testing' },
    ],
    correctOptionId: 'b',
    explanation:
      'TMMi 2.4 expects structured test design techniques, defined expected results, and traceable execution/incident logs.',
  },
]

/**
 * PLACEHOLDER / DRAFT 8-question Post-test (parallel structure to Pre-test across LO1–LO3 and K1–K3).
 * Replace with team-reviewed academic items aligned to TMMi v2.0 before pilot testing.
 */
export const POST_TEST_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'post-1',
    unit: 'K1',
    learningObjective: 'LO1',
    prompt:
      'An organization has an unsigned draft test strategy with no stakeholder review or alignment to the test policy. How should it be classified for 2.1?',
    options: [
      { id: 'a', label: 'Supporting (Add to Burger)' },
      { id: 'b', label: 'Insufficient (Back to Grill) — relevant, but missing approval and policy alignment' },
      { id: 'c', label: 'Irrelevant (Discard)' },
      { id: 'd', label: 'Fully Achieved' },
    ],
    correctOptionId: 'b',
    explanation:
      'An unapproved draft lacking alignment to policy is relevant but insufficient without review and commitment.',
  },
  {
    id: 'post-2',
    unit: 'K1',
    learningObjective: 'LO3',
    prompt:
      'A lead claims: "Our senior tester always saves the release, so 2.6 Implementation and Habit is achieved." How should you respond?',
    options: [
      { id: 'a', label: 'Agree, because individual heroics prove organizational maturity' },
      { id: 'b', label: 'Explain that institutionalization requires repeatable team-wide practice supported by training and resources, not reliance on one person' },
      { id: 'c', label: 'Mark 2.6 as Irrelevant' },
      { id: 'd', label: 'Remove the senior tester from future releases' },
    ],
    correctOptionId: 'b',
    explanation:
      'Institutionalization (2.6) ensures managed practices persist consistently across the team rather than depending on individuals.',
  },
  {
    id: 'post-3',
    unit: 'K2',
    learningObjective: 'LO1',
    prompt:
      'Which record provides the strongest supporting evidence for Test Planning (2.2)?',
    options: [
      { id: 'a', label: 'A risk-based test plan with effort estimates, entry/exit criteria, and stakeholder sign-off' },
      { id: 'b', label: 'A marketing launch slide deck' },
      { id: 'c', label: 'An empty Jira board created on release morning' },
      { id: 'd', label: 'A single Slack emoji reaction on a calendar invite' },
    ],
    correctOptionId: 'a',
    explanation:
      'A documented plan covering product risks, estimates, criteria, and stakeholder commitment directly supports 2.2.',
  },
  {
    id: 'post-4',
    unit: 'K2',
    learningObjective: 'LO2',
    prompt:
      'Suppose all evidence cards for a goal are either Irrelevant or Insufficient with major gaps. Which rating best reflects the evidence?',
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
    id: 'post-5',
    unit: 'K2',
    learningObjective: 'LO3',
    prompt:
      'In Test Monitoring and Control (2.3), why is a status report that shows slippage plus a logged scope/schedule adjustment stronger than a status chart alone?',
    options: [
      { id: 'a', label: 'It demonstrates both tracking progress and taking managed corrective action' },
      { id: 'b', label: 'It hides defects from management' },
      { id: 'c', label: 'It eliminates the need for test environments' },
      { id: 'd', label: 'It replaces the test policy' },
    ],
    correctOptionId: 'a',
    explanation:
      '2.3 requires both monitoring actual progress/quality against plan and executing corrective control actions when needed.',
  },
  {
    id: 'post-6',
    unit: 'K3',
    learningObjective: 'LO1',
    prompt:
      'A test case sheet lists input steps for checkout discounts but omits expected outputs and pass/fail criteria. How should you classify it for 2.4?',
    options: [
      { id: 'a', label: 'Supporting (Add to Burger)' },
      { id: 'b', label: 'Insufficient (Back to Grill) — missing expected results and pass/fail criteria' },
      { id: 'c', label: 'Irrelevant (Discard)' },
      { id: 'd', label: 'Proof of full test automation' },
    ],
    correctOptionId: 'b',
    explanation:
      'Test cases without expected results are related to 2.4 but insufficient to verify pass/fail outcomes consistently.',
  },
  {
    id: 'post-7',
    unit: 'K3',
    learningObjective: 'LO2',
    prompt:
      'For Test Environment (2.5), the team has a clear environment spec and verified staging setup, with only a minor gap in anonymized test data refresh. Which rating fits best?',
    options: [
      { id: 'a', label: 'Not Achieved' },
      { id: 'b', label: 'Largely Achieved' },
      { id: 'c', label: 'Irrelevant' },
      { id: 'd', label: 'Discard' },
    ],
    correctOptionId: 'b',
    explanation:
      'Strong core evidence with only a minor localized weakness corresponds to Largely Achieved.',
  },
  {
    id: 'post-8',
    unit: 'K3',
    learningObjective: 'LO3',
    prompt:
      'A stakeholder says: "Staging works on my laptop, so we don’t need environment intake checks for 2.5." What is the strongest counter-argument?',
    options: [
      { id: 'a', label: 'Laptops cannot run browsers' },
      { id: 'b', label: 'Without documented environment specifications and intake verification, tests produce unreliable results and miss configuration defects' },
      { id: 'c', label: 'TMMi Level 2 ignores test environments' },
      { id: 'd', label: 'Environment checks are only needed after production fails' },
    ],
    correctOptionId: 'b',
    explanation:
      'TMMi 2.5 emphasizes specifying, building, and verifying the test environment before execution so results are trustworthy.',
  },
]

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
