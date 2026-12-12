import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { GameEngineContext } from '../hooks/useGameEngine'
import { createMockEngine } from '../mocks/mockEngine'
import { GameScreen } from './GameScreen'

function setup() {
  const engine = createMockEngine()
  render(
    <GameEngineContext.Provider value={engine}>
      <GameScreen />
    </GameEngineContext.Provider>,
  )
  return engine
}

function classifyAll(engine: ReturnType<typeof createMockEngine>) {
  const { evidence, missingInfoOptions } = engine.getState().order
  evidence.forEach((e, i) => {
    engine.classify(e.id, i === 1 ? 'grill' : 'burger')
    if (i === 1) engine.selectMissingInfo(e.id, missingInfoOptions[0].id)
  })
}

describe('GameScreen', () => {
  it('shows the current order, zones, cards and customer', () => {
    const engine = setup()
    const { order } = engine.getState()
    expect(screen.getByRole('article', { name: /Order 1 of 6/ })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: /Add to Burger/ })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: /Back to Grill/ })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: /Discard/ })).toBeInTheDocument()
    order.evidence.forEach((e) => expect(screen.getByText(e.title)).toBeInTheDocument())
    expect(screen.getByText(`/ ${order.evidence.length} classified`, { exact: false })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Customer looks neutral/ })).toBeInTheDocument()
  })

  it('keeps Confirm disabled until every card is classified', () => {
    const engine = setup()
    const confirm = screen.getByRole('button', { name: 'Confirm Classification' })
    expect(confirm).toBeDisabled()
    act(() => classifyAll(engine))
    expect(screen.getByRole('button', { name: 'Confirm Classification' })).toBeEnabled()
  })

  it('updates zone counts and moves to the rating step after confirm', () => {
    const engine = setup()
    act(() => classifyAll(engine))
    const burger = screen.getByRole('region', { name: /Add to Burger/ })
    expect(within(burger).getByLabelText(/cards/)).toHaveTextContent(String(engine.getState().order.evidence.length - 1))
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Classification' }))
    expect(screen.getByText('How well is the goal achieved?')).toBeInTheDocument()
  })

  it('opens the recipe and ticks the checklist item', () => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: /Recipe card/ }))
    expect(screen.getByRole('dialog', { name: 'Mock process area 1' })).toBeInTheDocument()
    const item = screen.getByText('Review order and recipe').closest('li')!
    expect(item).toHaveTextContent('(done)')
  })

  it('uses a hint and shows it', () => {
    const engine = setup()
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }))
    expect(screen.getByRole('status')).toHaveTextContent(engine.getState().hints.current!)
    expect(screen.getByText('2 of 3 hints left')).toBeInTheDocument()
  })
})
