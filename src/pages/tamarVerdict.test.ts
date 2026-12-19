import { describe, expect, it } from 'vitest'
import { computeTamarLevel2Verdict, TAMAR_LEVEL2_AREAS } from './tamarVerdict'

describe('tamarVerdict', () => {
  it('covers all 6 canonical TMMi v2.0 Level 2 process areas (2.1–2.6)', () => {
    expect(TAMAR_LEVEL2_AREAS.map((a) => a.code)).toEqual([
      '2.1',
      '2.2',
      '2.3',
      '2.4',
      '2.5',
      '2.6',
    ])
  })

  it('keeps organization at Level 1 (Initial) when any area is N or P and prioritizes N first', () => {
    const verdict = computeTamarLevel2Verdict([])
    expect(verdict.achievedLevel).toBe(1)
    expect(verdict.levelLabel).toBe('TMMi Level 1 (Initial)')
    expect(verdict.passedCount).toBe(1)
    expect(verdict.totalAreas).toBe(6)
    expect(verdict.topPriorities.map((a) => a.code)).toEqual(['2.1', '2.5'])
  })

  it('awards TMMi Level 2 (Managed) when all 6 process areas achieve L or F', () => {
    const verdict = computeTamarLevel2Verdict([], [
      { code: '2.1', processArea: '2.1 Test Policy and Strategy (TPS)', unit: 'K1', rating: 'largely-achieved' },
      { code: '2.2', processArea: '2.2 Test Planning (TPL)', unit: 'K2', rating: 'fully-achieved' },
      { code: '2.3', processArea: '2.3 Test Monitoring and Control (TMC)', unit: 'K2', rating: 'largely-achieved' },
      { code: '2.4', processArea: '2.4 Test Design and Execution (TDE)', unit: 'K3', rating: 'fully-achieved' },
      { code: '2.5', processArea: '2.5 Test Environment (TEV)', unit: 'K3', rating: 'largely-achieved' },
      { code: '2.6', processArea: '2.6 Implementation and Habit (IH)', unit: 'K1', rating: 'fully-achieved' },
    ])
    expect(verdict.achievedLevel).toBe(2)
    expect(verdict.levelLabel).toBe('TMMi Level 2 (Managed)')
    expect(verdict.passedCount).toBe(6)
    expect(verdict.blockingAreas).toHaveLength(0)
  })
})
