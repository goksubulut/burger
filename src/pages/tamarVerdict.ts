import { orders as realOrders } from '../data/content'
import type { OrderResultSummary } from '../storage'
import type { GoalRating, Unit } from '../types/game'

export type TamarCode = 'N' | 'P' | 'L' | 'F'

export interface TamarAreaInput {
  code: string
  processArea: string
  unit: Unit
  rating: GoalRating
  playerRating?: GoalRating
  ratingCorrect?: boolean
}

export interface TamarAreaVerdict {
  code: string
  processArea: string
  unit: Unit
  rating: GoalRating
  codeLetter: TamarCode
  meetsLevel2: boolean
  playerRating?: GoalRating
  ratingCorrect?: boolean
}

export interface TamarLevel2Verdict {
  achievedLevel: 1 | 2
  levelLabel: string
  areas: TamarAreaVerdict[]
  passedCount: number
  totalAreas: number
  blockingAreas: TamarAreaVerdict[]
  topPriorities: TamarAreaVerdict[]
}

export const TAMAR_CODE_MAP: Record<GoalRating, TamarCode> = {
  'not-achieved': 'N',
  'partially-achieved': 'P',
  'largely-achieved': 'L',
  'fully-achieved': 'F',
}

interface CanonicalArea {
  code: string
  processArea: string
  unit: Unit
  defaultRating: GoalRating
}

const FALLBACK_CANONICAL_AREAS: readonly CanonicalArea[] = [
  { code: '2.1', processArea: '2.1 Test Policy and Strategy (TPS)', unit: 'K1', defaultRating: 'not-achieved' },
  { code: '2.2', processArea: '2.2 Test Planning (TPL)', unit: 'K2', defaultRating: 'partially-achieved' },
  { code: '2.3', processArea: '2.3 Test Monitoring and Control (TMC)', unit: 'K2', defaultRating: 'partially-achieved' },
  { code: '2.4', processArea: '2.4 Test Design and Execution (TDE)', unit: 'K3', defaultRating: 'partially-achieved' },
  { code: '2.5', processArea: '2.5 Test Environment (TEV)', unit: 'K3', defaultRating: 'not-achieved' },
  { code: '2.6', processArea: '2.6 Implementation and Habit (IH)', unit: 'K1', defaultRating: 'largely-achieved' },
]

function extractAreaCode(processArea: string): string {
  const match = /^(\d+\.\d+)/.exec(processArea.trim())
  return match ? match[1] : processArea
}

export const TAMAR_LEVEL2_AREAS: readonly CanonicalArea[] =
  realOrders.length > 0
    ? [...realOrders]
        .map((order) => ({
          code: extractAreaCode(order.processArea),
          processArea: order.processArea,
          unit: order.unit,
          defaultRating: order.rating.expert,
        }))
        .sort((a, b) => a.code.localeCompare(b.code))
    : FALLBACK_CANONICAL_AREAS

const SEVERITY_ORDER: Record<GoalRating, number> = {
  'not-achieved': 0,
  'partially-achieved': 1,
  'largely-achieved': 2,
  'fully-achieved': 3,
}

export function isTamarPassingRating(rating: GoalRating): boolean {
  return rating === 'largely-achieved' || rating === 'fully-achieved'
}

/**
 * Computes the TMMi Level 2 TAMAR maturity roll-up across all 6 Level 2 process areas (2.1–2.6).
 * Reaching Level 2 requires L or F in every applicable process area; any N or P keeps the
 * organization at Level 1 (Initial) and surfaces the highest-severity gaps first.
 */
export function computeTamarLevel2Verdict(
  completedOrders: readonly OrderResultSummary[],
  overrideAreas?: readonly TamarAreaInput[],
): TamarLevel2Verdict {
  const areas: TamarAreaVerdict[] = overrideAreas
    ? overrideAreas.map((item) => ({
        code: item.code,
        processArea: item.processArea,
        unit: item.unit,
        rating: item.rating,
        codeLetter: TAMAR_CODE_MAP[item.rating],
        meetsLevel2: isTamarPassingRating(item.rating),
        playerRating: item.playerRating,
        ratingCorrect: item.ratingCorrect,
      }))
    : TAMAR_LEVEL2_AREAS.map((canonical) => {
        const matched = completedOrders.find(
          (summary) => extractAreaCode(summary.processArea) === canonical.code,
        )
        const rating = matched?.ratingExpert ?? canonical.defaultRating
        return {
          code: canonical.code,
          processArea: matched?.processArea ?? canonical.processArea,
          unit: matched?.unit ?? canonical.unit,
          rating,
          codeLetter: TAMAR_CODE_MAP[rating],
          meetsLevel2: isTamarPassingRating(rating),
          playerRating: matched?.ratingPlayer,
          ratingCorrect: matched?.ratingCorrect,
        }
      })

  const passedCount = areas.filter((a) => a.meetsLevel2).length
  const blockingAreas = areas
    .filter((a) => !a.meetsLevel2)
    .sort((a, b) => SEVERITY_ORDER[a.rating] - SEVERITY_ORDER[b.rating] || a.code.localeCompare(b.code))
  const achievedLevel: 1 | 2 = blockingAreas.length === 0 && areas.length > 0 ? 2 : 1
  const topPriorities = blockingAreas.filter((a) => a.rating === 'not-achieved')

  return {
    achievedLevel,
    levelLabel: achievedLevel === 2 ? 'TMMi Level 2 (Managed)' : 'TMMi Level 1 (Initial)',
    areas,
    passedCount,
    totalAreas: areas.length,
    blockingAreas,
    topPriorities: topPriorities.length > 0 ? topPriorities : blockingAreas.slice(0, 2),
  }
}
