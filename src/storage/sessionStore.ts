import type { Classification, GamePhase, GoalRating, Unit } from '../types/game'
import {
  LEARNING_STAGES,
  RESUME_STAGES,
  SESSION_SCHEMA_VERSION,
  STORAGE_KEY,
  UNITS,
  type AssessmentBreakdown,
  type AssessmentRecord,
  type EngineAction,
  type EvidenceDecisionRecord,
  type GameProgressRecord,
  type LearningObjective,
  type LearningStage,
  type OrderResultSummary,
  type SessionData,
  type StageTimings,
} from './types'

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export interface SessionStore {
  getSession(): SessionData
  subscribe(listener: () => void): () => void
  update(updater: (current: SessionData) => SessionData): SessionData
  recordDuration(stage: LearningStage, elapsedMs: number): void
  reset(): SessionData
  hasSavedProgress(): boolean
}

const VALID_CLASSIFICATIONS: readonly Classification[] = ['burger', 'grill', 'trash']
const VALID_RATINGS: readonly GoalRating[] = [
  'not-achieved',
  'partially-achieved',
  'largely-achieved',
  'fully-achieved',
]
const VALID_PHASES: readonly GamePhase[] = ['classify', 'rate', 'defend', 'feedback', 'completed']
const VALID_OBJECTIVES: readonly LearningObjective[] = ['LO1', 'LO2', 'LO3']

const defaultNow = () => new Date().toISOString()

function createMemoryStorage(): StorageLike {
  const store = new Map<string, string>()
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value)
    },
    removeItem: (key) => {
      store.delete(key)
    },
  }
}

const fallbackMemoryStorage = createMemoryStorage()

export function getDefaultStorage(): StorageLike {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const s = window.localStorage
      if (
        typeof s.getItem === 'function' &&
        typeof s.setItem === 'function' &&
        typeof s.removeItem === 'function'
      ) {
        return s
      }
    }
  } catch {
    // Blocked localStorage (e.g. sandboxed iframe / private mode SecurityError)
  }
  return fallbackMemoryStorage
}

export function generateAnonymousId(): string {
  try {
    if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.randomUUID === 'function') {
      return `tk-${globalThis.crypto.randomUUID().slice(0, 8)}`
    }
  } catch {
    // Fall back to Math.random when crypto.randomUUID is unavailable
  }
  const randomPart = Math.random().toString(36).slice(2, 10).padEnd(8, '0').slice(0, 8)
  return `tk-${randomPart}`
}

export function createFreshSession(now: () => string = defaultNow): SessionData {
  const timestamp = now()
  return {
    version: SESSION_SCHEMA_VERSION,
    sessionId: generateAnonymousId(),
    createdAt: timestamp,
    updatedAt: timestamp,
    currentStage: 'menu',
    resumeStage: 'menu',
    hasVisitedHowToPlay: false,
    hasVisitedDossier: false,
    hasCompletedOnboarding: false,
    preTest: { answers: {} },
    game: {
      actions: [],
      completedOrders: [],
      hintsUsed: 0,
      currentOrderNumber: 0,
      totalOrders: 0,
      lastPhase: 'classify',
      score: 0,
      maxScore: 0,
    },
    postTest: { answers: {} },
    stageTimingsMs: {},
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

function isStringRecord(value: unknown): value is Record<string, string> {
  if (!isRecord(value)) return false
  return Object.values(value).every((v) => typeof v === 'string')
}

function isValidBreakdown(value: unknown): value is AssessmentBreakdown {
  return isRecord(value) && isNonNegativeNumber(value.correct) && isNonNegativeNumber(value.total)
}

function isValidBreakdownMap(value: unknown, allowedKeys: readonly string[]): boolean {
  if (!isRecord(value)) return false
  return Object.entries(value).every(
    ([key, val]) => allowedKeys.includes(key) && (val === undefined || isValidBreakdown(val)),
  )
}

function isValidAssessmentRecord(value: unknown): value is AssessmentRecord {
  if (!isRecord(value)) return false
  if (
    value.questionIds !== undefined &&
    (!Array.isArray(value.questionIds) || !value.questionIds.every(isNonEmptyString))
  ) {
    return false
  }
  if (!isStringRecord(value.answers)) return false
  if (value.score !== undefined && !isNonNegativeNumber(value.score)) return false
  if (value.total !== undefined && !isNonNegativeNumber(value.total)) return false
  if (value.startedAt !== undefined && !isNonEmptyString(value.startedAt)) return false
  if (value.completedAt !== undefined && !isNonEmptyString(value.completedAt)) return false
  if (value.byObjective !== undefined && !isValidBreakdownMap(value.byObjective, VALID_OBJECTIVES)) return false
  if (value.byUnit !== undefined && !isValidBreakdownMap(value.byUnit, UNITS)) return false
  return true
}

function isValidClassification(value: unknown): value is Classification {
  return typeof value === 'string' && (VALID_CLASSIFICATIONS as readonly string[]).includes(value)
}

function isValidGoalRating(value: unknown): value is GoalRating {
  return typeof value === 'string' && (VALID_RATINGS as readonly string[]).includes(value)
}

function isValidEngineAction(value: unknown): value is EngineAction {
  if (!isRecord(value) || !isNonEmptyString(value.at) || typeof value.type !== 'string') return false
  switch (value.type) {
    case 'classify':
      return isNonEmptyString(value.evidenceId) && isValidClassification(value.classification)
    case 'unclassify':
      return isNonEmptyString(value.evidenceId)
    case 'selectMissingInfo':
      return isNonEmptyString(value.evidenceId) && isNonEmptyString(value.optionId)
    case 'confirmClassification':
    case 'requestHint':
    case 'nextOrder':
      return true
    case 'submitRating':
      return isValidGoalRating(value.rating)
    case 'submitDefense':
      return (
        isRecord(value.defense) &&
        isNonEmptyString(value.defense.evidenceId) &&
        isNonEmptyString(value.defense.justificationId)
      )
    default:
      return false
  }
}

function isValidEvidenceDecision(value: unknown): value is EvidenceDecisionRecord {
  if (!isRecord(value)) return false
  return (
    isNonEmptyString(value.evidenceId) &&
    isValidClassification(value.player) &&
    isValidClassification(value.expert) &&
    (value.playerMissingInfoId === undefined || typeof value.playerMissingInfoId === 'string') &&
    (value.expertMissingInfoId === undefined || typeof value.expertMissingInfoId === 'string') &&
    typeof value.isCorrect === 'boolean'
  )
}

function isValidOrderResultSummary(value: unknown): value is OrderResultSummary {
  if (!isRecord(value)) return false
  return (
    isNonEmptyString(value.orderId) &&
    isNonNegativeNumber(value.orderNumber) &&
    typeof value.unit === 'string' &&
    (UNITS as readonly string[]).includes(value.unit as Unit) &&
    typeof value.processArea === 'string' &&
    isNonNegativeNumber(value.earned) &&
    isNonNegativeNumber(value.max) &&
    isNonNegativeNumber(value.evidenceCorrect) &&
    isNonNegativeNumber(value.evidenceTotal) &&
    isValidGoalRating(value.ratingPlayer) &&
    isValidGoalRating(value.ratingExpert) &&
    typeof value.ratingCorrect === 'boolean' &&
    typeof value.defenseEvidenceId === 'string' &&
    typeof value.defenseJustificationId === 'string' &&
    typeof value.defenseCorrect === 'boolean' &&
    Array.isArray(value.evidenceDecisions) &&
    value.evidenceDecisions.every(isValidEvidenceDecision) &&
    isNonEmptyString(value.completedAt)
  )
}

function isValidGameProgress(value: unknown): value is GameProgressRecord {
  if (!isRecord(value)) return false
  return (
    Array.isArray(value.actions) &&
    value.actions.every(isValidEngineAction) &&
    Array.isArray(value.completedOrders) &&
    value.completedOrders.every(isValidOrderResultSummary) &&
    isNonNegativeNumber(value.hintsUsed) &&
    isNonNegativeNumber(value.currentOrderNumber) &&
    isNonNegativeNumber(value.totalOrders) &&
    typeof value.lastPhase === 'string' &&
    (VALID_PHASES as readonly string[]).includes(value.lastPhase) &&
    isNonNegativeNumber(value.score) &&
    isNonNegativeNumber(value.maxScore) &&
    (value.startedAt === undefined || isNonEmptyString(value.startedAt)) &&
    (value.completedAt === undefined || isNonEmptyString(value.completedAt))
  )
}

function isValidStageTimings(value: unknown): value is StageTimings {
  if (!isRecord(value)) return false
  return Object.entries(value).every(
    ([stage, duration]) =>
      (LEARNING_STAGES as readonly string[]).includes(stage) &&
      (duration === undefined || isNonNegativeNumber(duration)),
  )
}

export function isValidSessionData(value: unknown): value is SessionData {
  if (!isRecord(value)) return false
  if (value.version !== SESSION_SCHEMA_VERSION) return false
  if (!isNonEmptyString(value.sessionId)) return false
  if (!isNonEmptyString(value.createdAt)) return false
  if (!isNonEmptyString(value.updatedAt)) return false
  if (value.completedAt !== undefined && !isNonEmptyString(value.completedAt)) return false
  if (
    typeof value.currentStage !== 'string' ||
    !(LEARNING_STAGES as readonly string[]).includes(value.currentStage)
  ) {
    return false
  }
  if (
    typeof value.resumeStage !== 'string' ||
    !(RESUME_STAGES as readonly string[]).includes(value.resumeStage)
  ) {
    return false
  }
  if (typeof value.hasVisitedHowToPlay !== 'boolean') return false
  if (typeof value.hasVisitedDossier !== 'boolean') return false
  if (
    value.hasCompletedOnboarding !== undefined &&
    typeof value.hasCompletedOnboarding !== 'boolean'
  ) {
    return false
  }
  if (!isValidAssessmentRecord(value.preTest)) return false
  if (!isValidGameProgress(value.game)) return false
  if (!isValidAssessmentRecord(value.postTest)) return false
  if (!isValidStageTimings(value.stageTimingsMs)) return false
  return true
}

export function loadSession(storage: StorageLike = getDefaultStorage()): SessionData | null {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return isValidSessionData(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveSession(session: SessionData, storage: StorageLike = getDefaultStorage()): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(session))
    return true
  } catch {
    return false
  }
}

export function clearSession(storage: StorageLike = getDefaultStorage()): void {
  try {
    storage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage removal failures
  }
}

export function hasResumableProgress(session: SessionData | null): boolean {
  if (session === null) return false
  return (
    session.resumeStage !== 'menu' ||
    Object.keys(session.preTest.answers).length > 0 ||
    session.preTest.completedAt !== undefined ||
    session.game.actions.length > 0 ||
    session.game.completedOrders.length > 0 ||
    Object.keys(session.postTest.answers).length > 0 ||
    session.postTest.completedAt !== undefined
  )
}

export function recordStageDuration(
  session: SessionData,
  stage: LearningStage,
  elapsedMs: number,
  now: () => string = defaultNow,
): SessionData {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0) return session
  const previous = session.stageTimingsMs[stage] ?? 0
  return {
    ...session,
    updatedAt: now(),
    stageTimingsMs: {
      ...session.stageTimingsMs,
      [stage]: previous + Math.round(elapsedMs),
    },
  }
}

export function createSessionStore(options?: {
  storage?: StorageLike
  now?: () => string
}): SessionStore {
  const storage = options?.storage ?? getDefaultStorage()
  const now = options?.now ?? defaultNow
  const listeners = new Set<() => void>()

  let current: SessionData = loadSession(storage) ?? createFreshSession(now)

  const notify = () => {
    listeners.forEach((listener) => listener())
  }

  return {
    getSession: () => current,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    update(updater) {
      const nextRaw = updater(current)
      if (nextRaw === current) return current
      const next: SessionData = {
        ...nextRaw,
        updatedAt: now(),
      }
      current = next
      saveSession(next, storage)
      notify()
      return next
    },
    recordDuration(stage, elapsedMs) {
      this.update((session) => recordStageDuration(session, stage, elapsedMs, now))
    },
    reset() {
      clearSession(storage)
      const fresh = createFreshSession(now)
      current = fresh
      notify()
      return fresh
    },
    hasSavedProgress() {
      return hasResumableProgress(current)
    },
  }
}
