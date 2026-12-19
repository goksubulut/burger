import type { Classification, Defense, GamePhase, GoalRating, Unit } from '../types/game'

export const STORAGE_KEY = 'test-kitchen.session.v1'
export const SESSION_SCHEMA_VERSION = 1 as const

export const LEARNING_STAGES = [
  'menu',
  'how-to-play',
  'dossier',
  'pre-test',
  'briefing',
  'game',
  'post-test',
  'results',
] as const

export const RESUME_STAGES = ['menu', 'pre-test', 'dossier', 'briefing', 'game', 'post-test', 'results'] as const

export const UNITS: readonly Unit[] = ['K1', 'K2', 'K3']

export type LearningStage = (typeof LEARNING_STAGES)[number]
export type ResumeStage = (typeof RESUME_STAGES)[number]
export type LearningObjective = 'LO1' | 'LO2' | 'LO3'
export type AssessmentKind = 'pre-test' | 'post-test'

export interface AssessmentBreakdown {
  correct: number
  total: number
}

export interface AssessmentRecord {
  /** Optional ordered question IDs drawn from the question pool for this session. */
  questionIds?: string[]
  answers: Record<string, string>
  score?: number
  total?: number
  byObjective?: Partial<Record<LearningObjective, AssessmentBreakdown>>
  byUnit?: Partial<Record<Unit, AssessmentBreakdown>>
  startedAt?: string
  completedAt?: string
}

export type EngineAction =
  | { type: 'classify'; evidenceId: string; classification: Classification; at: string }
  | { type: 'unclassify'; evidenceId: string; at: string }
  | { type: 'selectMissingInfo'; evidenceId: string; optionId: string; at: string }
  | { type: 'confirmClassification'; at: string }
  | { type: 'submitRating'; rating: GoalRating; at: string }
  | { type: 'submitDefense'; defense: Defense; at: string }
  | { type: 'requestHint'; at: string }
  | { type: 'nextOrder'; at: string }

export interface EvidenceDecisionRecord {
  evidenceId: string
  player: Classification
  expert: Classification
  playerMissingInfoId?: string
  expertMissingInfoId?: string
  isCorrect: boolean
}

export interface OrderResultSummary {
  orderId: string
  orderNumber: number
  unit: Unit
  processArea: string
  earned: number
  max: number
  evidenceCorrect: number
  evidenceTotal: number
  ratingPlayer: GoalRating
  ratingExpert: GoalRating
  ratingCorrect: boolean
  defenseEvidenceId: string
  defenseJustificationId: string
  defenseCorrect: boolean
  evidenceDecisions: EvidenceDecisionRecord[]
  completedAt: string
}

export interface GameProgressRecord {
  actions: EngineAction[]
  completedOrders: OrderResultSummary[]
  hintsUsed: number
  currentOrderNumber: number
  totalOrders: number
  lastPhase: GamePhase
  score: number
  maxScore: number
  startedAt?: string
  completedAt?: string
}

export type StageTimings = Partial<Record<LearningStage, number>>

export interface SessionData {
  version: typeof SESSION_SCHEMA_VERSION
  sessionId: string
  createdAt: string
  updatedAt: string
  completedAt?: string
  currentStage: LearningStage
  resumeStage: ResumeStage
  hasVisitedHowToPlay: boolean
  hasVisitedDossier: boolean
  hasCompletedOnboarding?: boolean
  preTest: AssessmentRecord
  game: GameProgressRecord
  postTest: AssessmentRecord
  stageTimingsMs: StageTimings
}

export interface UnitPerformanceSummary {
  unit: Unit
  ordersCompleted: number
  earned: number
  max: number
  percentage: number
  evidenceCorrect: number
  evidenceTotal: number
  ratingsCorrect: number
  defensesCorrect: number
}

export interface PilotExportPayload {
  exportVersion: 1
  exportedAt: string
  anonymousSessionId: string
  createdAt: string
  completedAt?: string
  totalDurationMs: number
  stageTimingsMs: StageTimings
  preTest: AssessmentRecord
  postTest: AssessmentRecord
  learningGain: {
    absolute: number | null
    percentagePoints: number | null
  }
  game: {
    score: number
    maxScore: number
    hintsUsed: number
    completedOrderCount: number
    totalOrders: number
    byUnit: UnitPerformanceSummary[]
    orders: OrderResultSummary[]
  }
}
