import { describe, expect, it } from 'vitest'
import { orders } from './content'

describe('content mapping', () => {
  it('names the practices in every TMMi reference and in the recipe', () => {
    expect(orders.length).toBeGreaterThan(0)
    for (const order of orders) {
      expect(order.rating.reference).toMatch(/\(P\d+\.\d+/)
      for (const card of order.evidence) {
        expect(card.expert.reference).toMatch(/\(P\d+\.\d+/)
        expect(card.expert.sourcePage).toBeGreaterThan(0)
      }
      expect(order.recipe.keyConcepts.some((c) => c.startsWith('Practices: P'))).toBe(true)
    }
  })
})
