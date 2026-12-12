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
 * Shared fictional company & incident brief aligned with src/data/source/orders.json.
 */
export const companyDossier: CompanyDossierContent = {
  isPlaceholderDraft: false,
  companyName: 'Test Kitchen Delivery Platform',
  industry: 'Online Food Ordering & Delivery Platform',
  teamSize: '2 dev teams (Courier & Restaurant) · 2 QA engineers · ~25 staff',
  productName: 'Friday Feast Campaign (Sprint 14)',
  incidentTitle: 'Friday Feast Multi-Coupon Stacking & 0-TL Orders Incident',
  incidentSummary:
    'At Friday 18:00, the platform launched its Friday Feast campaign with a mid-sprint change enabling sequential multi-coupon stacking. After 20:00, 18 partner restaurants received hundreds of 0-TL orders because discounts exceeded cart totals and staging lacked production’s 1-TL minimum cart feature flag. Support halted the campaign at 20:15, and 20 company records were gathered across 6 TMMi Level 2 process areas.',
  customerRepRole:
    'Company Representative — challenges your rating at every order with common testing misconceptions. Counter each objection with concrete evidence and TMMi v2.0 reasoning.',
  timeline: [
    {
      date: 'Mon 09:30',
      title: 'Initial Sprint 14 test plan shared',
      detail: 'Göksu (QA) published a risk-based single-coupon test plan with entry/exit criteria for both dev teams.',
    },
    {
      date: 'Wed 14:15',
      title: 'Mid-sprint scope change: multi-coupon stacking',
      detail: 'Zeynep (PM) enabled sequential coupon stacking for Friday 18:00 without a plan review; Mert (Dev) added two happy-path unit tests.',
    },
    {
      date: 'Thu 13:10 – 16:30',
      title: 'Staging data overwrite & payment sandbox outage',
      detail: 'An unannounced database migration wiped shared staging test data and the staging payment API key expired for two hours.',
    },
    {
      date: 'Fri 11:30 – 20:15',
      title: 'Unmet exit criteria, 18:00 launch & 0-TL incident',
      detail: 'Only 14 of 24 tests finished before launch; hundreds of 0-TL orders hit 18 restaurants after 20:00 until Ops halted the campaign.',
    },
  ],
  processAreas: [
    {
      orderNumber: 1,
      unit: 'K1',
      code: '2.1',
      name: 'Test Policy and Strategy (TPS)',
      evidenceCount: 4,
      purposeSummary:
        'Define high-level test objectives, principles, and organization-wide direction aligned with business goals (G1 Establish a Test Policy).',
      focusNote: 'Distinguishing approved, distributed policy artifacts from quality slogans or personal drafts.',
    },
    {
      orderNumber: 2,
      unit: 'K1',
      code: '2.6',
      name: 'Implementation and Habit (IH)',
      evidenceCount: 3,
      purposeSummary:
        'Establish and maintain an environment where test processes are supported and sustained as a habit even under deadline pressure (G2 Implement Infrastructure).',
      focusNote: 'Verifying documented processes, training, resources, and ongoing compliance monitoring.',
    },
    {
      orderNumber: 3,
      unit: 'K2',
      code: '2.2',
      name: 'Test Planning (TPL)',
      evidenceCount: 4,
      purposeSummary:
        'Define a risk-based test approach, realistic estimates, and well-founded plans for managing testing activities (G5 Obtain Commitment to the Test Plan).',
      focusNote: 'Reconciling work with resources and re-obtaining genuine stakeholder commitment after scope changes.',
    },
    {
      orderNumber: 4,
      unit: 'K2',
      code: '2.3',
      name: 'Test Monitoring and Control (TMC)',
      evidenceCount: 3,
      purposeSummary:
        'Provide visibility into test progress and product quality so appropriate corrective actions are taken on significant deviations (G3 Manage Corrective Actions to Closure).',
      focusNote: 'Separating informal status meetings from documented corrective actions tracked to closure.',
    },
    {
      orderNumber: 5,
      unit: 'K3',
      code: '2.4',
      name: 'Test Design and Execution (TDE)',
      evidenceCount: 3,
      purposeSummary:
        'Derive test conditions and cases from requirements and risks, implement and execute tests, and manage incidents to closure (G1 Perform Test Analysis and Design).',
      focusNote: 'Checking for boundary and negative test cases traced to updated risks rather than happy-path checks alone.',
    },
    {
      orderNumber: 6,
      unit: 'K3',
      code: '2.5',
      name: 'Test Environment (TEV)',
      evidenceCount: 3,
      purposeSummary:
        'Establish and maintain an adequate test environment and generic test data for manageable, repeatable test execution (G3 Manage and Control Test Environments).',
      focusNote: 'Verifying managed settings/feature flags, test data restore, shared bookings, and incident tracking.',
    },
  ],
}
