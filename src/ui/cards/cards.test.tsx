import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createMockEngine } from '../mocks/mockEngine'
import { EvidenceCard, FeedbackCard, OrderCard, RecipeCard } from '.'

const order = createMockEngine().getState().order
const card = order.evidence[0]

describe('EvidenceCard', () => {
  it('renders data from props', () => {
    render(<EvidenceCard card={card} />)
    expect(screen.getByText(card.title)).toBeInTheDocument()
    expect(screen.getByText(card.text)).toBeInTheDocument()
    expect(screen.getByText(card.id)).toBeInTheDocument()
  })

  it('is a toggle button when selectable (click, Enter, Space)', () => {
    const onSelect = vi.fn()
    render(<EvidenceCard card={card} state="selected" onSelect={onSelect} />)
    const el = screen.getByRole('button', { name: new RegExp(card.title) })
    expect(el).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(el)
    fireEvent.keyDown(el, { key: 'Enter' })
    fireEvent.keyDown(el, { key: ' ' })
    expect(onSelect).toHaveBeenCalledTimes(3)
  })

  it('shows where the player placed it, in text', () => {
    render(<EvidenceCard card={card} state="classified" placedIn="grill" />)
    expect(screen.getByText('Back to Grill')).toBeInTheDocument()
  })

  it('looks the same for every evidence card regardless of answer (no leak)', () => {
    const { container: a } = render(<EvidenceCard card={order.evidence[0]} />)
    const { container: b } = render(<EvidenceCard card={order.evidence[2]} />)
    expect(a.firstElementChild!.className).toBe(b.firstElementChild!.className)
  })
})

describe('OrderCard', () => {
  it('shows order number, unit, process area and goal', () => {
    render(<OrderCard order={order} />)
    expect(screen.getByText('01 / 06')).toBeInTheDocument()
    expect(screen.getByText(order.unit)).toBeInTheDocument()
    expect(screen.getByText(order.processArea)).toBeInTheDocument()
    expect(screen.getByText(order.goal)).toBeInTheDocument()
  })
})

describe('RecipeCard', () => {
  it('expands and collapses', () => {
    render(<RecipeCard processArea="K1" recipe={order.recipe} />)
    const toggle = screen.getByRole('button', { name: /full recipe/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByText(order.recipe.keyConcepts[0])).not.toBeVisible()
    fireEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(order.recipe.keyConcepts[0])).toBeVisible()
  })
})

describe('FeedbackCard', () => {
  it('compares player and expert decisions with reference and page', () => {
    render(
      <FeedbackCard
        feedback={{
          evidence: card,
          player: 'burger',
          expert: 'trash',
          isCorrect: false,
          explanation: 'Because.',
          reference: { reference: 'Ref X', sourcePage: 42 },
        }}
      />,
    )
    expect(screen.getByText('Incorrect')).toBeInTheDocument()
    expect(screen.getByText('Add to Burger')).toBeInTheDocument()
    expect(screen.getByText('Discard')).toBeInTheDocument()
    expect(screen.getByText(/Page 42/)).toBeInTheDocument()
  })
})
