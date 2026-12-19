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
  /** TMMi v2.0 / TAMAR reference shown in Results answer review. */
  sourcePage?: string
}

export interface GradedAssessment {
  score: number
  total: number
  byObjective: Partial<Record<LearningObjective, AssessmentBreakdown>>
  byUnit: Partial<Record<Unit, AssessmentBreakdown>>
}

/**
 * 24-question balanced TMMi v2.0 & TAMAR assessment pool (8 blueprint slots × 3 non-overlapping
 * variants). Uses pure TMMi v2.0 / TAMAR domain terminology (G/P naming, no kitchen jargon) so
 * pre-test and post-test accurately measure conceptual mastery and learning gain.
 */
export const ASSESSMENT_QUESTION_POOL: AssessmentQuestion[] = [
  /* -------------------- Slot 1: K1 · LO1 (PA 2.1 Evidence) -------------------- */
  {
    id: 'k1-lo1-a',
    slot: 1,
    unit: 'K1',
    learningObjective: 'LO1',
    prompt:
      'Which record best provides valid supporting evidence for TMMi v2.0 PA 2.1 G1 (Establish a Test Policy)?',
    options: [
      { id: 'a', label: 'A brief chat message saying "we care about software quality"' },
      {
        id: 'b',
        label:
          'A management-approved test policy defining organizational test objectives and distributed to teams',
      },
      { id: 'c', label: 'A list of UI color tokens used by frontend developers' },
      { id: 'd', label: 'A single developer’s personal unit-test checklist' },
    ],
    correctOptionId: 'b',
    explanation:
      'Under TMMi v2.0 PA 2.1 G1, a test policy must be agreed upon with stakeholders such as senior management (P1.2) and distributed across the organization (P1.3).',
    sourcePage: 'TMMi v2.0, PA 2.1 G1 (P1.2–P1.3), pp. 28–30',
  },
  {
    id: 'k1-lo1-b',
    slot: 1,
    unit: 'K1',
    learningObjective: 'LO1',
    prompt:
      'During a PA 2.1 G1 (Establish a Test Policy) review, you find a 2-page draft saved in one QA engineer’s personal drive that was never reviewed by management or shared with teams. How should you classify this record?',
    options: [
      { id: 'a', label: 'Valid and sufficient evidence showing G1 is Largely Achieved' },
      {
        id: 'b',
        label:
          'Relevant but insufficient evidence because it lacks stakeholder approval and organization-wide distribution',
      },
      { id: 'c', label: 'Completely irrelevant because QA engineers cannot draft policies' },
      { id: 'd', label: 'Proof that G1 is Fully Achieved once exported as PDF' },
    ],
    correctOptionId: 'b',
    explanation:
      'An unapproved personal draft relates directly to PA 2.1 G1, but without stakeholder agreement (P1.2) and distribution (P1.3) it is insufficient on its own.',
    sourcePage: 'TMMi v2.0, PA 2.1 G1 (P1.2–P1.3), pp. 28–30',
  },
  {
    id: 'k1-lo1-c',
    slot: 1,
    unit: 'K1',
    learningObjective: 'LO1',
    prompt:
      'In a PA 2.1 G1 interview, a developer states: "In six months here, I have never seen a written test policy; teams just test by habit." How should an assessor classify this interview note?',
    options: [
      {
        id: 'a',
        label:
          'Valid assessment evidence — credible records showing a practice gap justify a lower rating',
      },
      { id: 'b', label: 'Irrelevant — only records proving full compliance count as evidence' },
      { id: 'c', label: 'Irrelevant — developer interviews are excluded from TMMi assessments' },
      { id: 'd', label: 'Insufficient unless the developer writes a replacement policy' },
    ],
    correctOptionId: 'a',
    explanation:
      'Valid assessment evidence is objective rather than positive. Confirming engineers are unaware of a test policy directly evidences a PA 2.1 G1 distribution gap (P1.3).',
    sourcePage: 'TMMi v2.0, PA 2.1 G1 (P1.3), pp. 28–30',
  },

  /* -------------------- Slot 2: K1 · LO3 (PA 2.6 Misconception) -------------------- */
  {
    id: 'k1-lo3-a',
    slot: 2,
    unit: 'K1',
    learningObjective: 'LO3',
    prompt:
      'A manager argues: "We wrote a test strategy once two years ago, so PA 2.6 (Implementation and Habit) is fully achieved." What is the strongest evidence-based counter-argument?',
    options: [
      { id: 'a', label: 'Agree, because having any written strategy satisfies institutionalization' },
      {
        id: 'b',
        label:
          'Point out that PA 2.6 requires documented processes, training, resources, and ongoing monitoring so testing habits persist consistently',
      },
      { id: 'c', label: 'Ignore all policy records older than one sprint' },
      { id: 'd', label: 'Replace the strategy with raw defect counts from the last release' },
    ],
    correctOptionId: 'b',
    explanation:
      'PA 2.6 G2 requires documented processes (P2.1), trained staff (P2.2), adequate resources (P2.3), and monitoring (P2.4) so practices stay consistent over time.',
    sourcePage: 'TMMi v2.0, PA 2.6 G2 (P2.1–P2.4), pp. 68–70',
  },
  {
    id: 'k1-lo3-b',
    slot: 2,
    unit: 'K1',
    learningObjective: 'LO3',
    prompt:
      'A lead claims: "Our senior tester always saves the release, so PA 2.6 Implementation and Habit is achieved." How should an assessor respond?',
    options: [
      { id: 'a', label: 'Agree, because individual heroics prove organizational maturity' },
      {
        id: 'b',
        label:
          'Explain that PA 2.6 requires repeatable team-wide practice supported by training, resources, and monitoring rather than reliance on one person',
      },
      { id: 'c', label: 'Mark PA 2.6 as not applicable to software testing' },
      { id: 'd', label: 'Recommend removing the senior tester from future releases' },
    ],
    correctOptionId: 'b',
    explanation:
      'Institutionalization (PA 2.6) verifies that managed practices are embedded across the team and survive pressure instead of relying on individual heroics.',
    sourcePage: 'TMMi v2.0, PA 2.6 G2 (P2.1–P2.4), pp. 68–70',
  },
  {
    id: 'k1-lo3-c',
    slot: 2,
    unit: 'K1',
    learningObjective: 'LO3',
    prompt:
      'A stakeholder says: "We had no major outages last month, so our testing practices are clearly institutionalized." Why is this reasoning flawed?',
    options: [
      { id: 'a', label: 'Because outages only happen in TMMi Level 1 organizations' },
      {
        id: 'b',
        label:
          'A quiet month does not prove practices are planned, resourced, trained, and consistently followed under deadline pressure',
      },
      { id: 'c', label: 'Because institutionalization only measures automation speed' },
      { id: 'd', label: 'Because testing metrics should never be reviewed after release' },
    ],
    correctOptionId: 'b',
    explanation:
      'Absence of an outage is outcome luck, not evidence of institutionalization. PA 2.6 requires verifiable evidence of infrastructure (P2.1–P2.4) sustaining consistent habits.',
    sourcePage: 'TMMi v2.0, PA 2.6 G2 (P2.1–P2.4), pp. 68–70',
  },

  /* -------------------- Slot 3: K2 · LO1 (PA 2.2 Evidence) -------------------- */
  {
    id: 'k2-lo1-a',
    slot: 3,
    unit: 'K2',
    learningObjective: 'LO1',
    prompt:
      'Which record provides the strongest supporting evidence for TMMi v2.0 PA 2.2 (Test Planning)?',
    options: [
      {
        id: 'a',
        label:
          'A risk-based test plan with effort estimates, entry/exit criteria, and documented stakeholder commitment',
      },
      { id: 'b', label: 'A marketing launch slide deck' },
      { id: 'c', label: 'An empty issue tracker board created on release morning' },
      { id: 'd', label: 'A single chat reaction on a calendar invite' },
    ],
    correctOptionId: 'a',
    explanation:
      'A documented plan covering product risks, estimates, criteria, and explicit stakeholder commitment (G5, P5.1–P5.2) directly supports PA 2.2.',
    sourcePage: 'TMMi v2.0, PA 2.2 G5 (P5.1–P5.2), pp. 42–43',
  },
  {
    id: 'k2-lo1-b',
    slot: 3,
    unit: 'K2',
    learningObjective: 'LO1',
    prompt:
      'You find a spreadsheet listing test tasks and target dates, with no product risk analysis, estimation basis, or stakeholder sign-off. How should you classify it for PA 2.2?',
    options: [
      { id: 'a', label: 'Strong supporting evidence — dates alone prove complete test planning' },
      {
        id: 'b',
        label:
          'Relevant but insufficient evidence — missing risk basis, estimation rationale, and commitment',
      },
      { id: 'c', label: 'Completely irrelevant — schedules never relate to test planning' },
      { id: 'd', label: 'Proof that PA 2.2 is Fully Achieved' },
    ],
    correctOptionId: 'b',
    explanation:
      'A schedule without product risk identification, effort estimation rationale, or stakeholder commitment relates to PA 2.2 but is insufficient on its own.',
    sourcePage: 'TMMi v2.0, PA 2.2 G1–G5, pp. 33–43',
  },
  {
    id: 'k2-lo1-c',
    slot: 3,
    unit: 'K2',
    learningObjective: 'LO1',
    prompt:
      'While collecting evidence specifically for PA 2.2 (Test Planning), you receive a Slack message noting that a staging payment API key expired and returned 503 errors for two hours. How should you classify it for PA 2.2?',
    options: [
      {
        id: 'a',
        label:
          'Irrelevant to PA 2.2 — it concerns test environment availability (PA 2.5), not test planning',
      },
      { id: 'b', label: 'Valid evidence proving the test plan was never created' },
      {
        id: 'c',
        label: 'Insufficient evidence only because the stack trace was not attached',
      },
      { id: 'd', label: 'Valid evidence proving PA 2.2 G5 is Not Achieved' },
    ],
    correctOptionId: 'a',
    explanation:
      'A record can be authentic and part of the same incident timeline yet belong to a different process area. Staging API outages fall under PA 2.5 (Test Environment), not PA 2.2.',
    sourcePage: 'TMMi v2.0, PA 2.2 (p. 33) vs PA 2.5 (p. 60)',
  },

  /* -------------------- Slot 4: K2 · LO2 (TAMAR Scale & Level 2 Roll-up) -------------------- */
  {
    id: 'k2-lo2-a',
    slot: 4,
    unit: 'K2',
    learningObjective: 'LO2',
    prompt:
      'Under TAMAR, a team has a 95% test execution pass rate, yet its planning and review records show inconsistent practices with major gaps. How should the goal rating scale (N / P / L / F) be applied?',
    options: [
      { id: 'a', label: 'Fully Achieved (85–100%), because 95% of tests passed' },
      {
        id: 'b',
        label:
          'Do not map test pass rates to TAMAR ratings — N/P/L/F percentages (0–25%, >25–60%, >60–85%, >85–100%) measure evidence-backed practice consistency, not test pass rates',
      },
      { id: 'c', label: 'Largely Achieved, by averaging 95% pass rate with 50% documentation' },
      { id: 'd', label: 'Not Applicable, because TAMAR only rates defect density' },
    ],
    correctOptionId: 'b',
    explanation:
      'In TAMAR, N (0–25%), P (>25–60%), L (>60–85%), and F (>85–100%) reflect the consistency and completeness of evidence-backed process practices—never test execution pass rates.',
    sourcePage: 'TMMi v2.0 & TAMAR Rating Scale Guidelines, pp. 18–22',
  },
  {
    id: 'k2-lo2-b',
    slot: 4,
    unit: 'K2',
    learningObjective: 'LO2',
    prompt:
      'An organization receives F or L on five TMMi Level 2 process areas (2.1, 2.2, 2.3, 2.4, and 2.6), but PA 2.5 (Test Environment) is rated P (Partially Achieved). What is the overall TAMAR Level 2 verdict?',
    options: [
      { id: 'a', label: 'TMMi Level 2 Achieved, because 5 out of 6 process areas passed' },
      {
        id: 'b',
        label:
          'TMMi Level 1 (Initial) — reaching Level 2 requires L or F in every applicable process area; even one N or P holds the organization at Level 1',
      },
      { id: 'c', label: 'TMMi Level 2 Achieved with a conditional warning badge' },
      { id: 'd', label: 'TMMi Level 3 Pending, averaged across all six ratings' },
    ],
    correctOptionId: 'b',
    explanation:
      'Under TAMAR roll-up rules, achieving TMMi Level 2 requires L (Largely) or F (Fully) in all 6 applicable process areas (2.1–2.6). Any single N or P keeps the organization at Level 1 (Initial).',
    sourcePage: 'TMMi v2.0 & TAMAR Level 2 Roll-up Rules, pp. 18–24',
  },
  {
    id: 'k2-lo2-c',
    slot: 4,
    unit: 'K2',
    learningObjective: 'LO2',
    prompt:
      'Which statement accurately combines both core TAMAR rating rules for a TMMi Level 2 assessment?',
    options: [
      {
        id: 'a',
        label:
          'Passing 90% of automated tests guarantees an F rating, and achieving 4 of 6 process areas grants Level 2',
      },
      {
        id: 'b',
        label:
          'N/P/L/F bands measure evidence-backed practice consistency (not test pass rates), and Level 2 requires L or F in every applicable process area (2.1–2.6)',
      },
      {
        id: 'c',
        label:
          'Only PA 2.1 and PA 2.4 require L or F; remaining process areas may stay at P for Level 2 certification',
      },
      {
        id: 'd',
        label:
          'TAMAR averages the percentage of passed test cases across all six process areas to determine Level 2',
      },
    ],
    correctOptionId: 'b',
    explanation:
      'Both TAMAR rules work together: (1) N/P/L/F percentages quantify evidence-backed practice consistency—not test pass rates—and (2) every applicable Level 2 process area must achieve L or F (even one P keeps the organization at Level 1).',
    sourcePage: 'TMMi v2.0 & TAMAR Assessment Rules, pp. 18–24',
  },

  /* -------------------- Slot 5: K2 · LO3 (PA 2.2 / 2.3 Misconception) -------------------- */
  {
    id: 'k2-lo3-a',
    slot: 5,
    unit: 'K2',
    learningObjective: 'LO3',
    prompt:
      'Mid-sprint, a Product Manager adds a complex pricing rule without extending the release date, edits one line in the test plan, and says: "Nobody objected, so we are all set." How should you counter the claim that PA 2.2 G5 is achieved?',
    options: [
      { id: 'a', label: 'Agile sprints never allow scope changes under TMMi' },
      { id: 'b', label: 'Only the CTO, not a Product Manager, can approve test plans' },
      { id: 'c', label: 'Digital approvals are invalid unless physically signed on paper' },
      {
        id: 'd',
        label:
          'PA 2.2 G5 requires reconciling changed work with resources and obtaining explicit renewed stakeholder commitment rather than assuming agreement from silence',
      },
    ],
    correctOptionId: 'd',
    explanation:
      'PA 2.2 G5 requires reviewing the plan with stakeholders to obtain real commitments (P5.1) and reconciling work vs. resources (P5.2) whenever scope changes.',
    sourcePage: 'TMMi v2.0, PA 2.2 G5 (P5.1–P5.2), pp. 42–43',
  },
  {
    id: 'k2-lo3-b',
    slot: 5,
    unit: 'K2',
    learningObjective: 'LO3',
    prompt:
      'QA reports unmet high-risk exit criteria hours before release. The PM holds a brief meeting saying "We are closely tracking it" and ships without executing any mitigation. A stakeholder claims PA 2.3 G3 is achieved because they met. Which reply is accurate?',
    options: [
      { id: 'a', label: 'Meetings involving Product Managers do not count under PA 2.3' },
      { id: 'b', label: 'Verbally discussing a deviation satisfies corrective action' },
      {
        id: 'c',
        label:
          'Holding a meeting is not control; PA 2.3 G3 requires analyzing deviations, defining agreed corrective actions, and tracking them to closure',
      },
      { id: 'd', label: 'Unmet exit criteria belong only to PA 2.4, never PA 2.3' },
    ],
    correctOptionId: 'c',
    explanation:
      'PA 2.3 G3 requires analyzing significant deviations (P3.1), agreeing on corrective actions (P3.2), and tracking those actions to closure (P3.3).',
    sourcePage: 'TMMi v2.0, PA 2.3 G3 (P3.1–P3.3), pp. 50–51',
  },
  {
    id: 'k2-lo3-c',
    slot: 5,
    unit: 'K2',
    learningObjective: 'LO3',
    prompt:
      'A team tracks weekly pass/fail charts in PA 2.3 (Test Monitoring and Control) but never logs corrective actions when execution falls behind plan. What key practice is missing?',
    options: [
      { id: 'a', label: 'Higher-resolution dashboard graphics' },
      {
        id: 'b',
        label: 'Documented corrective/control actions taken in response to deviations and tracked to closure',
      },
      { id: 'c', label: 'Removing failed tests from weekly status reports' },
      { id: 'd', label: 'Deferring monitoring until after production release' },
    ],
    correctOptionId: 'b',
    explanation:
      'Passive tracking without corrective actions leaves the "Control" side of PA 2.3 G3 (P3.2–P3.3) incomplete.',
    sourcePage: 'TMMi v2.0, PA 2.3 G3 (P3.1–P3.3), pp. 50–51',
  },

  /* -------------------- Slot 6: K3 · LO1 (PA 2.4 Evidence) -------------------- */
  {
    id: 'k3-lo1-a',
    slot: 6,
    unit: 'K3',
    learningObjective: 'LO1',
    prompt:
      'Which artifact is irrelevant when assessing TMMi v2.0 PA 2.4 (Test Design and Execution)?',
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
      'An office catering invoice has no connection to test design, execution, or incident management and is irrelevant evidence for PA 2.4.',
    sourcePage: 'TMMi v2.0, PA 2.4 G1–G2, pp. 53–58',
  },
  {
    id: 'k3-lo1-b',
    slot: 6,
    unit: 'K3',
    learningObjective: 'LO1',
    prompt:
      'A test case sheet lists input steps for discount stacking but omits expected outputs and pass/fail criteria. How should an assessor classify it for PA 2.4?',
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
      'Test cases without expected results relate to PA 2.4 G1 but are insufficient to verify outcomes consistently during execution.',
    sourcePage: 'TMMi v2.0, PA 2.4 G1 (P1.2–P1.5), pp. 53–55',
  },
  {
    id: 'k3-lo1-c',
    slot: 6,
    unit: 'K3',
    learningObjective: 'LO1',
    prompt:
      'Which record provides strong supporting evidence for PA 2.4 Test Execution and Incident Management?',
    options: [
      {
        id: 'a',
        label:
          'An execution log showing pass/fail outcomes linked to logged incident reports with reproduction steps',
      },
      { id: 'b', label: 'A screenshot of a clean desktop wallpaper' },
      { id: 'c', label: 'An informal note stating "tests looked okay yesterday"' },
      { id: 'd', label: 'A list of team vacation dates' },
    ],
    correctOptionId: 'a',
    explanation:
      'Traceable execution logs linked to structured incident reports directly evidence managed execution and defect tracking in PA 2.4.',
    sourcePage: 'TMMi v2.0, PA 2.4 G2, pp. 56–58',
  },

  /* -------------------- Slot 7: K3 · LO2 (PA 2.4 / 2.5 Goal Rating) -------------------- */
  {
    id: 'k3-lo2-a',
    slot: 7,
    unit: 'K3',
    learningObjective: 'LO2',
    prompt:
      'For a release, QA executes 14 existing single-coupon test cases and a developer adds two passing happy-path unit tests for a new multi-coupon feature, but no boundary or negative cases are designed or traced. How should PA 2.4 G1 be rated?',
    options: [
      { id: 'a', label: 'Fully Achieved — all executed tests passed with zero failures' },
      {
        id: 'b',
        label:
          'Partially Achieved — baseline and happy-path tests exist, but systematic test design techniques and traceability were skipped for the high-risk change',
      },
      { id: 'c', label: 'Largely Achieved — developer unit tests always cover >60% of system risk' },
      { id: 'd', label: 'Not Achieved — developer unit tests are excluded from TMMi Level 2' },
    ],
    correctOptionId: 'b',
    explanation:
      'PA 2.4 G1 covers deriving test conditions and cases with design techniques such as boundary value analysis (P1.2–P1.3), identifying test data (P1.4), and maintaining horizontal traceability (P1.5).',
    sourcePage: 'TMMi v2.0, PA 2.4 G1 (P1.2–P1.5), pp. 53–55',
  },
  {
    id: 'k3-lo2-b',
    slot: 7,
    unit: 'K3',
    learningObjective: 'LO2',
    prompt:
      'For PA 2.5 (Test Environment), the team has a clear environment specification and verified staging intake checks, with only one minor gap in anonymized test-data refresh automation. Which rating fits best?',
    options: [
      { id: 'a', label: 'Not Achieved' },
      { id: 'b', label: 'Largely Achieved' },
      { id: 'c', label: 'Irrelevant' },
      { id: 'd', label: 'Not Applicable' },
    ],
    correctOptionId: 'b',
    explanation:
      'Strong core evidence across environment specification and intake verification with only a minor localized weakness corresponds to Largely Achieved (>60–85%).',
    sourcePage: 'TMMi v2.0, PA 2.5 G1–G3, pp. 60–65',
  },
  {
    id: 'k3-lo2-c',
    slot: 7,
    unit: 'K3',
    learningObjective: 'LO2',
    prompt:
      'In PA 2.5 (Test Environment), a written environment specification exists, but staging setup is unverified and test data is copied ad-hoc with frequent breaks. Which rating is most justified?',
    options: [
      { id: 'a', label: 'Fully Achieved' },
      { id: 'b', label: 'Partially Achieved' },
      { id: 'c', label: 'Automatically Certified' },
      { id: 'd', label: 'Irrelevant' },
    ],
    correctOptionId: 'b',
    explanation:
      'Having a specification while lacking reliable verification and managed test data reflects Partially Achieved (>25–60%).',
    sourcePage: 'TMMi v2.0, PA 2.5 G2–G3, pp. 62–65',
  },

  /* -------------------- Slot 8: K3 · LO3 (PA 2.4 / 2.5 Misconception) -------------------- */
  {
    id: 'k3-lo3-a',
    slot: 8,
    unit: 'K3',
    learningObjective: 'LO3',
    prompt:
      'An engineering lead argues PA 2.5 G3 is achieved because a shared staging server is up over VPN, even though feature flags differ from production, teams overwrite each other’s test data, and outages go unlogged. Which counter-argument is grounded in TMMi v2.0?',
    options: [
      { id: 'a', label: 'PA 2.5 prohibits shared staging servers for all teams' },
      { id: 'b', label: 'Staging servers must be rebuilt from scratch every sprint' },
      { id: 'c', label: 'VPN connectivity alone satisfies environment management' },
      {
        id: 'd',
        label:
          'A running server is insufficient; G3 requires configuration management, generic test-data control, coordinated shared usage, and tracking environment incidents',
      },
    ],
    correctOptionId: 'd',
    explanation:
      'PA 2.5 G3 explicitly covers configuration/systems management (P3.1), generic test data management (P3.2), shared availability coordination (P3.3), and incident management to closure (P3.4).',
    sourcePage: 'TMMi v2.0, PA 2.5 G3 (P3.1–P3.4), pp. 64–65',
  },
  {
    id: 'k3-lo3-b',
    slot: 8,
    unit: 'K3',
    learningObjective: 'LO3',
    prompt:
      'Why is "we ran a few quick manual checks before deploying" insufficient to satisfy PA 2.4 (Test Design and Execution)?',
    options: [
      { id: 'a', label: 'Manual testing is forbidden under TMMi Level 2' },
      {
        id: 'b',
        label:
          'Ad-hoc checks without structured test design techniques, expected results, or traceable execution records do not demonstrate managed test execution',
      },
      { id: 'c', label: 'TMMi only evaluates unit tests written by architects' },
      { id: 'd', label: 'Defects cannot be logged during manual testing' },
    ],
    correctOptionId: 'b',
    explanation:
      'PA 2.4 expects structured test design techniques, defined expected results, and traceable execution/incident logs.',
    sourcePage: 'TMMi v2.0, PA 2.4 G1–G2, pp. 53–58',
  },
  {
    id: 'k3-lo3-c',
    slot: 8,
    unit: 'K3',
    learningObjective: 'LO3',
    prompt:
      'A developer argues: "We fixed the bug directly in chat, so logging an incident report wastes time." How does this conflict with PA 2.4?',
    options: [
      { id: 'a', label: 'Chat tools cannot display screenshots' },
      {
        id: 'b',
        label:
          'Without structured incident logging and tracking, teams lose defect traceability, root-cause visibility, and verification of fixes',
      },
      { id: 'c', label: 'Developers are not allowed to fix defects during testing' },
      { id: 'd', label: 'PA 2.4 only applies after a product is retired' },
    ],
    correctOptionId: 'b',
    explanation:
      'Structured incident management in PA 2.4 ensures defects are recorded, prioritized, tracked, and verified reliably.',
    sourcePage: 'TMMi v2.0, PA 2.4 G2, pp. 56–58',
  },
]

const POOL_BY_ID = new Map(ASSESSMENT_QUESTION_POOL.map((q) => [q.id, q]))
const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8] as const

/** Deterministic default 8-question sets (first and second non-overlapping variant per slot). */
export const PRE_TEST_QUESTIONS: AssessmentQuestion[] = SLOTS.map(
  (slot) => ASSESSMENT_QUESTION_POOL.filter((q) => q.slot === slot)[0],
)

export const POST_TEST_QUESTIONS: AssessmentQuestion[] = SLOTS.map(
  (slot) => ASSESSMENT_QUESTION_POOL.filter((q) => q.slot === slot)[1],
)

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
 * Draws a balanced, non-overlapping pair of 8-question Pre-test and Post-test sets
 * from the 24-question pool (1 variant per slot for Pre-test, a different variant
 * from the same slot for Post-test).
 */
export function drawBalancedAssessmentPair(rng: () => number = Math.random): {
  preQuestionIds: string[]
  postQuestionIds: string[]
} {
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
