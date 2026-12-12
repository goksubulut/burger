import type { Unit } from '../../types/game'

export interface DossierTimelineEvent {
  date: string
  title: string
  detail: string
}

export interface ProcessAreaGuideItem {
  orderNumber: number
  unit: Unit
  code: string
  name: string
  evidenceCount: number
  purposeSummary: string
  focusNote: string
}

export interface CompanyDossierContent {
  isPlaceholderDraft: boolean
  companyName: string
  industry: string
  teamSize: string
  productName: string
  incidentTitle: string
  incidentSummary: string
  customerRepRole: string
  timeline: DossierTimelineEvent[]
  processAreas: ProcessAreaGuideItem[]
}

/**
 * PLACEHOLDER / DRAFT scenario data for UI & learning-flow development.
 * Replace with the team's finalized fictional company & release incident copy
 * once academic content is cross-checked against TMMi v2.0.
 */
export const companyDossier: CompanyDossierContent = {
  isPlaceholderDraft: true,
  companyName: 'BistroByte Software (Draft Case)',
  industry: 'Online Food Ordering & Delivery Platform',
  teamSize: '28 engineers · 5 QA testers · 2 release leads',
  productName: 'QuickBite Checkout v2.4',
  incidentTitle: 'Peak-Hour Checkout Failure After v2.4 Release',
  incidentSummary:
    'Following the v2.4 release, duplicate discount calculations and intermittent payment timeouts disrupted peak dinner orders. Leadership requested an internal TMMi Level 2 review of the records produced before and during the release to understand which test practices are truly in place versus merely claimed.',
  customerRepRole:
    'Engineering Delivery Lead — joins your station during each order to question your evidence decisions and challenge common testing misconceptions.',
  timeline: [
    {
      date: 'Week 1',
      title: 'Release kickoff & test policy discussion',
      detail: 'Stakeholders referenced an existing test policy draft and high-level strategy notes.',
    },
    {
      date: 'Week 2–3',
      title: 'Test planning & schedule tracking',
      detail: 'Risk items, test estimates, and sprint progress charts were circulated before feature freeze.',
    },
    {
      date: 'Week 4',
      title: 'Test design, execution & staging run',
      detail: 'Test cases were executed in a shared staging environment with partial production-like data.',
    },
    {
      date: 'Release Day',
      title: 'Production incident & post-release audit',
      detail: 'Checkout errors surfaced under load; 20 company records were collected across 6 TMMi Level 2 areas.',
    },
  ],
  processAreas: [
    {
      orderNumber: 1,
      unit: 'K1',
      code: '2.1',
      name: 'Test Policy and Strategy',
      evidenceCount: 4,
      purposeSummary:
        'Develop and establish an agreed test policy and an organization-wide or program-level test strategy aligned with business objectives.',
      focusNote: 'Distinguishing approved, actionable policy/strategy artifacts from informal notes.',
    },
    {
      orderNumber: 2,
      unit: 'K1',
      code: '2.6',
      name: 'Implementation and Habit',
      evidenceCount: 3,
      purposeSummary:
        'Institutionalize managed testing practices so teams apply them consistently across projects rather than ad-hoc.',
      focusNote: 'Verifying sustained habit and repeatable practice rather than one-off heroics.',
    },
    {
      orderNumber: 3,
      unit: 'K2',
      code: '2.2',
      name: 'Test Planning',
      evidenceCount: 4,
      purposeSummary:
        'Define a structured test approach based on identified risks, estimates, schedule, entry/exit criteria, and stakeholder commitment.',
      focusNote: 'Checking whether plans are risk-based, estimated, and committed to.',
    },
    {
      orderNumber: 4,
      unit: 'K2',
      code: '2.3',
      name: 'Test Monitoring and Control',
      evidenceCount: 3,
      purposeSummary:
        'Track test progress and product quality against the plan and take corrective action when deviations occur.',
      focusNote: 'Looking for both monitoring metrics and documented control actions.',
    },
    {
      orderNumber: 5,
      unit: 'K3',
      code: '2.4',
      name: 'Test Design and Execution',
      evidenceCount: 3,
      purposeSummary:
        'Design structured test cases using test design techniques, execute them systematically, and log defects with traceability.',
      focusNote: 'Separating systematic design/execution logs from unstructured exploratory claims.',
    },
    {
      orderNumber: 6,
      unit: 'K3',
      code: '2.5',
      name: 'Test Environment',
      evidenceCount: 3,
      purposeSummary:
        'Specify, build, verify, and manage stable test environments and test data needed for reliable test execution.',
      focusNote: 'Checking environment requirements, intake verification, and data readiness.',
    },
  ],
}
