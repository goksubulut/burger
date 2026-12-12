import { describe, expect, it } from 'vitest'
import { createMockEngine } from './mockEngine'

function classifyAll(engine: ReturnType<typeof createMockEngine>) {
  const { evidence, missingInfoOptions } = engine.getState().order
  evidence.forEach((e, i) => {
    engine.classify(e.id, i === 1 ? 'grill' : 'burger')
    if (i === 1) engine.selectMissingInfo(e.id, missingInfoOptions[0].id)
  })
}

describe('mock engine', () => {
  it('starts on order 1 in the classify phase without answers in the view', () => {
    const engine = createMockEngine()
    const s = engine.getState()
    expect(s.phase).toBe('classify')
    expect(s.order.number).toBe(1)
    expect(s.feedback).toBeUndefined()
    expect(JSON.stringify(s.order)).not.toContain('expert')
  })

  it('keeps each card in exactly one category and supports undo', () => {
    const engine = createMockEngine()
    const id = engine.getState().order.evidence[0].id
    engine.classify(id, 'burger')
    engine.classify(id, 'trash')
    expect(engine.getState().decision.classifications).toEqual({ [id]: 'trash' })
    engine.unclassify(id)
    expect(engine.getState().decision.classifications).toEqual({})
  })

  it('blocks confirm until all cards are classified and grill cards have missing info', () => {
    const engine = createMockEngine()
    const [a, b] = engine.getState().order.evidence
    engine.classify(a.id, 'burger')
    expect(engine.getState().canConfirmClassification).toBe(false)
    classifyAll(engine)
    engine.unclassify(b.id)
    engine.classify(b.id, 'grill')
    expect(engine.getState().canConfirmClassification).toBe(false)
    engine.selectMissingInfo(b.id, 'mi-1')
    expect(engine.getState().canConfirmClassification).toBe(true)
  })

  it('plays one order end to end and resets state for the next one', () => {
    const engine = createMockEngine()
    classifyAll(engine)
    engine.confirmClassification()
    expect(engine.getState().phase).toBe('rate')
    engine.submitRating('partially-achieved')
    expect(engine.getState().phase).toBe('defend')
    const obj = engine.getState().objection!
    engine.submitDefense({ evidenceId: obj.evidenceOptions[0].id, justificationId: obj.justifications[0].id })
    const s = engine.getState()
    expect(s.phase).toBe('feedback')
    expect(s.feedback?.evidence).toHaveLength(s.order.evidence.length)
    engine.nextOrder()
    const next = engine.getState()
    expect(next.order.number).toBe(2)
    expect(next.decision.classifications).toEqual({})
    expect(next.feedback).toBeUndefined()
  })

  it('limits hints', () => {
    const engine = createMockEngine(undefined, { totalHints: 1 })
    engine.requestHint()
    engine.requestHint()
    expect(engine.getState().hints.remaining).toBe(0)
    expect(engine.getState().hints.current).toBeDefined()
  })

  it('returns a stable state object between emits', () => {
    const engine = createMockEngine()
    expect(engine.getState()).toBe(engine.getState())
  })
})
