export {
  LEARNING_STAGES,
  RESUME_STAGES,
  SESSION_SCHEMA_VERSION,
  STORAGE_KEY,
  UNITS,
} from './types'
export type {
  AssessmentBreakdown,
  AssessmentKind,
  AssessmentRecord,
  EngineAction,
  EvidenceDecisionRecord,
  GameProgressRecord,
  LearningObjective,
  LearningStage,
  OrderResultSummary,
  PilotExportPayload,
  ResumeStage,
  SessionData,
  StageTimings,
  UnitPerformanceSummary,
} from './types'

export {
  clearSession,
  createFreshSession,
  createSessionStore,
  generateAnonymousId,
  getDefaultStorage,
  hasResumableProgress,
  isValidSessionData,
  loadSession,
  recordStageDuration,
  saveSession,
} from './sessionStore'
export type { SessionStore, StorageLike } from './sessionStore'

export {
  createPersistedEngine,
  replayEngineActions,
  summarizeOrderFeedback,
} from './enginePersistence'
export type { ReplayResult } from './enginePersistence'

export {
  aggregateUnitPerformance,
  buildPilotExport,
  escapeCsvCell,
  formatPilotExportCsv,
  formatPilotExportJson,
  triggerPilotJsonDownload,
} from './pilotExport'
