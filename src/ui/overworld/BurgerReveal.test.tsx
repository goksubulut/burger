import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import type { OrderResultSummary } from '../../storage/types'
import type { GoalRating } from '../../types/game'
import { BurgerReveal } from './BurgerReveal'

function summary(orderNumber: number, ratingPlayer: GoalRating, ratingExpert: GoalRating): OrderResultSummary {
  return {
    orderId: `order-0${orderNumber}`,
    orderNumber,
    unit: 'K1',
    processArea: 'x',
    earned: 0,
    max: 0,
    evidenceCorrect: 0,
    evidenceTotal: 0,
    ratingPlayer,
    ratingExpert,
    ratingCorrect: ratingPlayer === ratingExpert,
    defenseEvidenceId: '',
    defenseJustificationId: '',
    defenseCorrect: true,
    evidenceDecisions: [],
    completedAt: '',
  }
}

describe('BurgerReveal', () => {
  it('cooks each layer by how far the rating was from the expert band and scores the burger', () => {
    render(
      <BurgerReveal
        open
        score={42}
        onClose={vi.fn()}
        onServe={vi.fn()}
        completedOrders={[
          summary(1, 'partially-achieved', 'partially-achieved'),
          summary(2, 'fully-achieved', 'largely-achieved'),
          summary(3, 'not-achieved', 'largely-achieved'),
        ]}
      />,
    )
    const layers = within(screen.getByRole('list', { name: 'Burger layers' })).getAllByRole('listitem')
    expect(layers).toHaveLength(3)
    expect(layers[0]).toHaveTextContent('You: P · Expert: P')
    expect(layers[0]).toHaveTextContent('Perfect')
    expect(layers[1]).toHaveTextContent('A little off')
    expect(layers[2]).toHaveTextContent('Ruined')
    // (2 + 1 + 0) / 6
    expect(screen.getByText('50%')).toBeInTheDocument()
    expect(screen.getByText(/Cheese is badly underdone!/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Serve & Start Audit Receipt/ })).toBeEnabled()
  })
})
