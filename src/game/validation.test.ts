import { describe, expect, it } from 'vitest'
import type { OrderContent } from '../types/game'
import { mockOrders } from '../ui/mocks/mockOrders'
import { assertValidOrders, OrderValidationError, validateOrders } from './validation'

function cloneOrders(): OrderContent[] {
  return structuredClone(mockOrders)
}

describe('validateOrders', () => {
  it('accepts valid mockOrders', () => {
    const result = validateOrders(mockOrders)
    expect(result).toEqual({ valid: true, errors: [] })
    expect(() => assertValidOrders(mockOrders)).not.toThrow()
  })

  it('rejects an empty orders list', () => {
    const result = validateOrders([])
    expect(result.valid).toBe(false)
    expect(result.errors[0]).toMatch(/non-empty/)
    expect(() => assertValidOrders([])).toThrow(OrderValidationError)
  })

  it('detects duplicate orderId and duplicate evidence IDs within and across orders', () => {
    const orders = cloneOrders().slice(0, 2)
    orders[1].orderId = orders[0].orderId
    orders[1].evidence[0].id = orders[0].evidence[0].id
    orders[0].evidence[1].id = orders[0].evidence[0].id

    const result = validateOrders(orders)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('duplicate orderId'))).toBe(true)
    expect(result.errors.some((e) => e.includes('within order'))).toBe(true)
    expect(result.errors.some((e) => e.includes('across orders'))).toBe(true)
  })

  it('enforces missingInfoId presence for grill cards and absence for non-grill cards', () => {
    const orders = cloneOrders().slice(0, 1)
    const grillCard = orders[0].evidence.find((e) => e.expert.classification === 'grill')!
    const burgerCard = orders[0].evidence.find((e) => e.expert.classification === 'burger')!

    grillCard.expert.missingInfoId = 'non-existent-mi'
    burgerCard.expert.missingInfoId = 'mi-1'

    const result = validateOrders(orders)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('not found in missingInfoOptions'))).toBe(true)
    expect(result.errors.some((e) => e.includes('non-grill evidence must not specify'))).toBe(true)

    delete grillCard.expert.missingInfoId
    const resultMissing = validateOrders([orders[0]])
    expect(resultMissing.errors.some((e) => e.includes('must specify expert.missingInfoId'))).toBe(true)
  })

  it('validates expert references, source pages, rating, and objection bindings', () => {
    const orders = cloneOrders().slice(0, 1)
    orders[0].evidence[0].expert.reference = '   '
    orders[0].evidence[0].expert.sourcePage = -1
    orders[0].rating.expert = 'invalid-rating' as OrderContent['rating']['expert']
    orders[0].objection.evidenceOptionIds = ['missing-ev']
    orders[0].objection.expert.evidenceId = 'wrong-ev'
    orders[0].objection.expert.justificationId = 'wrong-just'
    orders[0].hints = []

    const result = validateOrders(orders)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.includes('expert.reference'))).toBe(true)
    expect(result.errors.some((e) => e.includes('expert.sourcePage'))).toBe(true)
    expect(result.errors.some((e) => e.includes('invalid rating.expert'))).toBe(true)
    expect(result.errors.some((e) => e.includes('does not exist in order.evidence'))).toBe(true)
    expect(result.errors.some((e) => e.includes('objection.expert.evidenceId'))).toBe(true)
    expect(result.errors.some((e) => e.includes('objection.expert.justificationId'))).toBe(true)
    expect(result.errors.some((e) => e.includes('hints must be a non-empty array'))).toBe(true)
  })
})
