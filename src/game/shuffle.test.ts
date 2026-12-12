import { describe, expect, it } from 'vitest'
import { createRng, shuffleArray } from './shuffle'

describe('shuffle', () => {
  it('produces deterministic sequences for identical numeric and string seeds', () => {
    const rngA1 = createRng(42)
    const rngA2 = createRng(42)
    expect([rngA1(), rngA1(), rngA1()]).toEqual([rngA2(), rngA2(), rngA2()])

    const rngS1 = createRng('tmmi-level-2')
    const rngS2 = createRng('tmmi-level-2')
    expect([rngS1(), rngS1(), rngS1()]).toEqual([rngS2(), rngS2(), rngS2()])
  })

  it('produces different sequences for different seeds', () => {
    const rng1 = createRng(1)
    const rng2 = createRng(2)
    const seq1 = Array.from({ length: 5 }, () => rng1())
    const seq2 = Array.from({ length: 5 }, () => rng2())
    expect(seq1).not.toEqual(seq2)
  })

  it('handles non-finite numeric seeds safely', () => {
    const rngNaN = createRng(Number.NaN)
    const rngZero = createRng(0)
    expect([rngNaN(), rngNaN()]).toEqual([rngZero(), rngZero()])
  })

  it('shuffles without mutating the input array and preserves all elements', () => {
    const input = ['a', 'b', 'c', 'd', 'e', 'f']
    const snapshot = input.slice()
    const shuffled = shuffleArray(input, createRng('order-1'))

    expect(input).toEqual(snapshot)
    expect(shuffled).not.toBe(input)
    expect(shuffled.slice().sort()).toEqual(input.slice().sort())
    expect(shuffled).not.toEqual(input)
  })

  it('handles empty and single-element arrays', () => {
    expect(shuffleArray([], createRng(7))).toEqual([])
    expect(shuffleArray(['only'], createRng(7))).toEqual(['only'])
  })
})
