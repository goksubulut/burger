import { describe, expect, it } from 'vitest'
import {
  aggregateUnitPerformance,
  buildPilotExport,
  createFreshSession,
  escapeCsvCell,
  formatPilotExportCsv,
  formatPilotExportJson,
  type OrderResultSummary,
  type SessionData,
} from './index'

function makeOrderSummary(overrides: Partial<OrderResultSummary>): OrderResultSummary {
  return {
    orderId: 'order-1',
    orderNumber: 1,
    unit: 'K1',
    processArea: '2.1 Test Policy and Strategy',
    earned: 4,
    max: 6,
    evidenceCorrect: 3,
    evidenceTotal: 4,
    ratingPlayer: 'partially-achieved',
    ratingExpert: 'partially-achieved',
    ratingCorrect: true,
    defenseEvidenceId: 'E11',
    defenseJustificationId: 'j-1',
    defenseCorrect: false,
    evidenceDecisions: [],
    completedAt: '2026-12-12T10:15:00.000Z',
    ...overrides,
  }
}

function makeCompletedSession(): SessionData {
  const base = createFreshSession(() => '2026-12-12T10:00:00.000Z')
  return {
    ...base,
    sessionId: 'tk-abc12345',
    completedAt: '2026-12-12T10:35:00.000Z',
    currentStage: 'results',
    resumeStage: 'results',
    preTest: {
      answers: { q1: 'a', q2: 'b' },
      score: 3,
      total: 8,
      completedAt: '2026-12-12T10:04:00.000Z',
    },
    postTest: {
      answers: { q1: 'c', q2: 'b' },
      score: 7,
      total: 8,
      completedAt: '2026-12-12T10:33:00.000Z',
    },
    stageTimingsMs: {
      menu: 15000,
      'pre-test': 240000,
      game: 1440000,
      'post-test': 210000,
    },
    game: {
      ...base.game,
      hintsUsed: 2,
      currentOrderNumber: 6,
      totalOrders: 6,
      lastPhase: 'completed',
      score: 18,
      maxScore: 22,
      completedOrders: [
        makeOrderSummary({ orderId: 'o1', orderNumber: 1, unit: 'K1', earned: 5, max: 6, ratingCorrect: true, defenseCorrect: true }),
        makeOrderSummary({ orderId: 'o2', orderNumber: 2, unit: 'K1', earned: 4, max: 5, ratingCorrect: true, defenseCorrect: false }),
        makeOrderSummary({ orderId: 'o3', orderNumber: 3, unit: 'K2', earned: 5, max: 6, ratingCorrect: false, defenseCorrect: true }),
        makeOrderSummary({ orderId: 'o4', orderNumber: 4, unit: 'K3', earned: 4, max: 5, ratingCorrect: true, defenseCorrect: false }),
      ],
    },
  }
}

describe('pilotExport', () => {
  it('aggregates performance for K1, K2 and K3 including empty units', () => {
    const summaries = aggregateUnitPerformance([
      makeOrderSummary({ orderId: 'o1', unit: 'K1', earned: 4, max: 6, evidenceCorrect: 3, evidenceTotal: 4, ratingCorrect: true, defenseCorrect: false }),
      makeOrderSummary({ orderId: 'o2', unit: 'K1', earned: 5, max: 5, evidenceCorrect: 3, evidenceTotal: 3, ratingCorrect: true, defenseCorrect: true }),
      makeOrderSummary({ orderId: 'o5', unit: 'K3', earned: 3, max: 5, evidenceCorrect: 2, evidenceTotal: 3, ratingCorrect: false, defenseCorrect: true }),
    ])

    expect(summaries).toEqual([
      {
        unit: 'K1',
        ordersCompleted: 2,
        earned: 9,
        max: 11,
        percentage: 82,
        evidenceCorrect: 6,
        evidenceTotal: 7,
        ratingsCorrect: 2,
        defensesCorrect: 1,
      },
      {
        unit: 'K2',
        ordersCompleted: 0,
        earned: 0,
        max: 0,
        percentage: 0,
        evidenceCorrect: 0,
        evidenceTotal: 0,
        ratingsCorrect: 0,
        defensesCorrect: 0,
      },
      {
        unit: 'K3',
        ordersCompleted: 1,
        earned: 3,
        max: 5,
        percentage: 60,
        evidenceCorrect: 2,
        evidenceTotal: 3,
        ratingsCorrect: 0,
        defensesCorrect: 1,
      },
    ])
  })

  it('builds anonymous pilot payload with duration and positive, negative, and null learning gain', () => {
    const completed = makeCompletedSession()
    const payload = buildPilotExport(completed, () => '2026-12-12T10:36:00.000Z')

    expect(payload.exportVersion).toBe(1)
    expect(payload.exportedAt).toBe('2026-12-12T10:36:00.000Z')
    expect(payload.anonymousSessionId).toBe('tk-abc12345')
    expect(payload.totalDurationMs).toBe(15000 + 240000 + 1440000 + 210000)
    expect(payload.learningGain).toEqual({
      absolute: 4,
      percentagePoints: 50,
    })

    // Ensure no personal identifiers leak into exported keys
    const json = formatPilotExportJson(payload)
    expect(() => JSON.parse(json)).not.toThrow()
    expect(JSON.parse(json)).toEqual(payload)
    const lowerKeys = Object.keys(payload).map((k) => k.toLowerCase())
    expect(lowerKeys).not.toContain('name')
    expect(lowerKeys).not.toContain('email')
    expect(lowerKeys).not.toContain('studentid')

    // Negative gain + timestamp duration fallback when stageTimingsMs is empty
    const negativeSession: SessionData = {
      ...completed,
      stageTimingsMs: {},
      preTest: { answers: {}, score: 6, total: 8 },
      postTest: { answers: {}, score: 4, total: 8 },
    }
    const negativePayload = buildPilotExport(negativeSession)
    expect(negativePayload.totalDurationMs).toBe(35 * 60 * 1000)
    expect(negativePayload.learningGain).toEqual({
      absolute: -2,
      percentagePoints: -25,
    })

    // Null gain when tests are incomplete
    const partialSession = createFreshSession()
    const partialPayload = buildPilotExport(partialSession)
    expect(partialPayload.totalDurationMs).toBe(0)
    expect(partialPayload.learningGain).toEqual({
      absolute: null,
      percentagePoints: null,
    })
  })

  it('formats CSV with exact headers, matching column count, and RFC-4180 escaping', () => {
    const payload = buildPilotExport(makeCompletedSession())
    const csv = formatPilotExportCsv(payload)
    const lines = csv.split('\n')
    expect(lines).toHaveLength(2)

    const expectedHeader =
      'session_id,created_at,completed_at,total_duration_sec,pre_score,pre_total,post_score,post_total,gain_abs,gain_pct_pts,game_score,game_max,hints_used,k1_earned,k1_max,k2_earned,k2_max,k3_earned,k3_max'
    expect(lines[0]).toBe(expectedHeader)

    const headerCols = lines[0].split(',')
    const valueCols = lines[1].split(',')
    expect(valueCols).toHaveLength(headerCols.length)
    expect(valueCols[0]).toBe('tk-abc12345')
    expect(valueCols[3]).toBe('1905')
    expect(valueCols[8]).toBe('4')
    expect(valueCols[9]).toBe('50')
    expect(valueCols[13]).toBe('9')
    expect(valueCols[14]).toBe('11')
    expect(valueCols[15]).toBe('5')
    expect(valueCols[16]).toBe('6')
    expect(valueCols[17]).toBe('4')
    expect(valueCols[18]).toBe('5')

    expect(escapeCsvCell('plain')).toBe('plain')
    expect(escapeCsvCell('a,b')).toBe('"a,b"')
    expect(escapeCsvCell('say "hi"')).toBe('"say ""hi"""')
    expect(escapeCsvCell('line1\nline2')).toBe('"line1\nline2"')
    expect(escapeCsvCell(null)).toBe('')
  })
})
