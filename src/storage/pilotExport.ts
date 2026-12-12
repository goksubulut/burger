import {
  UNITS,
  type OrderResultSummary,
  type PilotExportPayload,
  type SessionData,
  type UnitPerformanceSummary,
} from './types'

const defaultNow = () => new Date().toISOString()

export function aggregateUnitPerformance(
  completedOrders: readonly OrderResultSummary[],
): UnitPerformanceSummary[] {
  return UNITS.map((unit) => {
    const unitOrders = completedOrders.filter((order) => order.unit === unit)
    const earned = unitOrders.reduce((sum, order) => sum + order.earned, 0)
    const max = unitOrders.reduce((sum, order) => sum + order.max, 0)
    const evidenceCorrect = unitOrders.reduce((sum, order) => sum + order.evidenceCorrect, 0)
    const evidenceTotal = unitOrders.reduce((sum, order) => sum + order.evidenceTotal, 0)
    const ratingsCorrect = unitOrders.filter((order) => order.ratingCorrect).length
    const defensesCorrect = unitOrders.filter((order) => order.defenseCorrect).length

    return {
      unit,
      ordersCompleted: unitOrders.length,
      earned,
      max,
      percentage: max > 0 ? Math.round((earned / max) * 100) : 0,
      evidenceCorrect,
      evidenceTotal,
      ratingsCorrect,
      defensesCorrect,
    }
  })
}

function computeTotalDurationMs(session: SessionData): number {
  const fromStages = Object.values(session.stageTimingsMs).reduce<number>((sum, value) => {
    if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
      return sum + value
    }
    return sum
  }, 0)

  if (fromStages > 0) return fromStages

  if (session.completedAt) {
    const createdMs = Date.parse(session.createdAt)
    const completedMs = Date.parse(session.completedAt)
    if (Number.isFinite(createdMs) && Number.isFinite(completedMs) && completedMs >= createdMs) {
      return completedMs - createdMs
    }
  }

  return 0
}

function computeLearningGain(session: SessionData): PilotExportPayload['learningGain'] {
  const preScore = session.preTest.score
  const preTotal = session.preTest.total
  const postScore = session.postTest.score
  const postTotal = session.postTest.total

  const absolute =
    typeof preScore === 'number' && typeof postScore === 'number'
      ? postScore - preScore
      : null

  const percentagePoints =
    typeof preScore === 'number' &&
    typeof postScore === 'number' &&
    typeof preTotal === 'number' &&
    typeof postTotal === 'number' &&
    preTotal > 0 &&
    postTotal > 0
      ? Math.round((postScore / postTotal - preScore / preTotal) * 100)
      : null

  return { absolute, percentagePoints }
}

export function buildPilotExport(
  session: SessionData,
  now: () => string = defaultNow,
): PilotExportPayload {
  return {
    exportVersion: 1,
    exportedAt: now(),
    anonymousSessionId: session.sessionId,
    createdAt: session.createdAt,
    completedAt: session.completedAt,
    totalDurationMs: computeTotalDurationMs(session),
    stageTimingsMs: { ...session.stageTimingsMs },
    preTest: {
      ...session.preTest,
      answers: { ...session.preTest.answers },
    },
    postTest: {
      ...session.postTest,
      answers: { ...session.postTest.answers },
    },
    learningGain: computeLearningGain(session),
    game: {
      score: session.game.score,
      maxScore: session.game.maxScore,
      hintsUsed: session.game.hintsUsed,
      completedOrderCount: session.game.completedOrders.length,
      totalOrders: session.game.totalOrders,
      byUnit: aggregateUnitPerformance(session.game.completedOrders),
      orders: session.game.completedOrders,
    },
  }
}

export function formatPilotExportJson(payload: PilotExportPayload): string {
  return JSON.stringify(payload, null, 2)
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return ''
  const text = String(value)
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`
  }
  return text
}

const CSV_HEADERS = [
  'session_id',
  'created_at',
  'completed_at',
  'total_duration_sec',
  'pre_score',
  'pre_total',
  'post_score',
  'post_total',
  'gain_abs',
  'gain_pct_pts',
  'game_score',
  'game_max',
  'hints_used',
  'k1_earned',
  'k1_max',
  'k2_earned',
  'k2_max',
  'k3_earned',
  'k3_max',
] as const

export function formatPilotExportCsv(payload: PilotExportPayload): string {
  const byUnit = new Map(payload.game.byUnit.map((summary) => [summary.unit, summary]))
  const k1 = byUnit.get('K1')
  const k2 = byUnit.get('K2')
  const k3 = byUnit.get('K3')

  const row = [
    payload.anonymousSessionId,
    payload.createdAt,
    payload.completedAt ?? '',
    Number((payload.totalDurationMs / 1000).toFixed(1)),
    payload.preTest.score ?? '',
    payload.preTest.total ?? '',
    payload.postTest.score ?? '',
    payload.postTest.total ?? '',
    payload.learningGain.absolute ?? '',
    payload.learningGain.percentagePoints ?? '',
    payload.game.score,
    payload.game.maxScore,
    payload.game.hintsUsed,
    k1?.earned ?? 0,
    k1?.max ?? 0,
    k2?.earned ?? 0,
    k2?.max ?? 0,
    k3?.earned ?? 0,
    k3?.max ?? 0,
  ]

  return `${CSV_HEADERS.join(',')}\n${row.map(escapeCsvCell).join(',')}`
}

export function triggerPilotJsonDownload(payload: PilotExportPayload): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return
  const json = formatPilotExportJson(payload)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `test-kitchen-pilot-${payload.anonymousSessionId}.json`
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
