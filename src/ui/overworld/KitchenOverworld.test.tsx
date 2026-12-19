import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createGameEngine } from '../../game'
import { GameEngineContext } from '../hooks/useGameEngine'
import { mockOrders } from '../mocks/mockOrders'
import { KitchenOverworld } from './KitchenOverworld'

function solveActiveOrderInModal() {
  // Classify all cards via keyboard/click fallback inside the open StationMissionModal
  const dialog = screen.getByRole('dialog')
  const evidenceButtons = within(dialog).getAllByRole('button', { name: /^Evidence / })
  const zone = (name: RegExp) => within(dialog).getByRole('region', { name })

  evidenceButtons.forEach((btn, idx) => {
    fireEvent.click(btn)
    if (idx === 1) {
      fireEvent.click(within(zone(/Insufficient evidence/)).getByRole('button', { name: /place .* here/ }))
      const missingDialog = screen.getByRole('dialog', { name: 'What is missing?' })
      const radios = within(missingDialog).getAllByRole('radio')
      fireEvent.click(radios[0])
      fireEvent.click(within(missingDialog).getByRole('button', { name: 'Save' }))
    } else {
      fireEvent.click(within(zone(/Supporting evidence/)).getByRole('button', { name: /place .* here/ }))
    }
  })

  fireEvent.click(within(dialog).getByRole('button', { name: 'Confirm Classification' }))
  fireEvent.click(within(dialog).getByRole('radio', { name: /^Partially Achieved/ }))
  fireEvent.click(within(dialog).getByRole('button', { name: 'Confirm Rating' }))

  const radios = within(dialog).getAllByRole('radio')
  fireEvent.click(radios[0])
  fireEvent.click(radios[radios.length - 1])
  fireEvent.click(within(dialog).getByRole('button', { name: 'Answer the Customer' }))
}

describe('KitchenOverworld', () => {
  it('renders 6 sequential stations, live burger tray, and locked Service Pass', () => {
    const engine = createGameEngine(mockOrders, { seed: 'overworld-1' })
    render(
      <GameEngineContext.Provider value={engine}>
        <KitchenOverworld completedOrders={[]} onServeCustomer={vi.fn()} />
      </GameEngineContext.Provider>,
    )

    expect(screen.getByRole('region', { name: '2D Kitchen Overworld' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Live burger tray' })).toBeInTheDocument()
    expect(screen.getByText('Prep Island · 0/6')).toBeInTheDocument()

    const station1 = screen.getByRole('button', { name: /Station 1: Grill \/ Patty.*active/ })
    const station2 = screen.getByRole('button', { name: /Station 2: Prep Board.*locked/ })
    const servicePass = screen.getByRole('button', { name: /Service Pass · Customer Counter.*locked/ })

    expect(station1).toBeEnabled()
    expect(station2).toBeDisabled()
    expect(servicePass).toBeDisabled()
  })

  it('opens the active station modal via click or E key and advances to the next station on completion', () => {
    const engine = createGameEngine(mockOrders, { seed: 'overworld-2' })
    render(
      <GameEngineContext.Provider value={engine}>
        <KitchenOverworld completedOrders={[]} onServeCustomer={vi.fn()} />
      </GameEngineContext.Provider>,
    )

    // Open Station 1 via E key
    fireEvent.keyDown(window, { key: 'e' })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Order 1 of 6' })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'What this goal requires' })).toBeInTheDocument()

    // Solve Order 1 and return to kitchen -> Station 2 unlocks
    solveActiveOrderInModal()
    fireEvent.click(screen.getByRole('button', { name: /Return to Kitchen → Next Station/ }))

    expect(screen.queryByRole('article', { name: 'Order 1 of 6' })).toBeNull()
    expect(screen.getByRole('button', { name: /Station 1: Grill \/ Patty.*completed/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /Station 2: Prep Board.*active/ })).toBeEnabled()
  })

  it('dresses Station 1 in grill-specific zones and a doneness rating, Station 2 keeps the default', () => {
    const engine = createGameEngine(mockOrders, { seed: 'overworld-theme' })
    render(
      <GameEngineContext.Provider value={engine}>
        <KitchenOverworld completedOrders={[]} onServeCustomer={vi.fn()} />
      </GameEngineContext.Provider>,
    )
    fireEvent.keyDown(window, { key: 'e' })
    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByRole('region', { name: 'Plate it: Supporting evidence' })).toBeInTheDocument()
    expect(within(dialog).getByRole('region', { name: 'Back on the grill: Insufficient evidence' })).toBeInTheDocument()
    expect(within(dialog).getByRole('region', { name: 'Burnt, bin it: Irrelevant evidence' })).toBeInTheDocument()

    for (const btn of within(dialog).getAllByRole('button', { name: /^Evidence / })) {
      fireEvent.click(btn)
      fireEvent.click(within(within(dialog).getByRole('region', { name: /Supporting evidence/ })).getByRole('button', { name: /place .* here/ }))
    }
    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirm Classification' }))
    expect(within(dialog).getByText('How cooked is this goal?')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('radio', { name: /^Largely Achieved/ }))
    expect(within(dialog).getAllByText(/Medium/).length).toBeGreaterThan(0)
  })

  it('unlocks Service Pass after Station 6 and calls onServeCustomer from handoff modal', () => {
    const onServeCustomer = vi.fn()
    const engine = createGameEngine([mockOrders[0]], { seed: 'overworld-final' })
    render(
      <GameEngineContext.Provider value={engine}>
        <KitchenOverworld completedOrders={[]} onServeCustomer={onServeCustomer} />
      </GameEngineContext.Provider>,
    )

    act(() => {
      const s = engine.getState()
      s.order.evidence.forEach((ev, idx) => {
        engine.classify(ev.id, idx === 1 ? 'grill' : 'burger')
        if (idx === 1) engine.selectMissingInfo(ev.id, s.order.missingInfoOptions[0].id)
      })
      engine.confirmClassification()
      engine.submitRating('partially-achieved')
      const obj = engine.getState().objection!
      engine.submitDefense({
        evidenceId: obj.evidenceOptions[0].id,
        justificationId: obj.justifications[0].id,
      })
      engine.nextOrder()
    })

    const servicePass = screen.getByRole('button', {
      name: /Service Pass · Customer Counter \(active\)/,
    })
    expect(servicePass).toBeEnabled()
    fireEvent.click(servicePass)

    const handoff = screen.getByRole('dialog', { name: 'Order Up! Ready to Serve the Customer' })
    expect(within(handoff).getByText(/Friday Feast Burger/)).toBeInTheDocument()
    expect(within(handoff).getByText(/Kitchen Audit Receipt/)).toBeInTheDocument()
    expect(within(handoff).queryByRole('button', { name: 'Back to Kitchen' })).toBeNull()
    fireEvent.click(
      within(handoff).getByRole('button', { name: /Serve & Start Audit Receipt \(Post-test\)/ }),
    )
    expect(onServeCustomer).toHaveBeenCalledOnce()
  })

  it('shows step-aware non-repeating hints inside a clean Hint Modal and hides Customer panel on Feedback', () => {
    const customOrder = {
      ...mockOrders[0],
      hints: ['Classify clue 1', 'Rate clue 2', 'Defend clue 3'],
    }
    const engine = createGameEngine([customOrder], { seed: 'overworld-hints' })
    render(
      <GameEngineContext.Provider value={engine}>
        <KitchenOverworld completedOrders={[]} onServeCustomer={vi.fn()} />
      </GameEngineContext.Provider>,
    )

    fireEvent.keyDown(window, { key: 'e' })
    const dialog = screen.getByRole('dialog')

    // Stage 1: Ask Hint spends 1 credit and opens the clean Chef's Guiding Clue modal (no inline box)
    fireEvent.click(within(dialog).getByRole('button', { name: /Ask Hint \(3\/3\)/ }))
    expect(within(dialog).queryByRole('note', { name: 'Chef’s hint' })).toBeNull()
    const hintModal1 = screen.getByRole('dialog', { name: 'Chef’s Guiding Clue' })
    expect(within(hintModal1).getByText('Classify clue 1')).toBeInTheDocument()
    fireEvent.click(within(hintModal1).getByRole('button', { name: 'Got it' }))
    expect(engine.getState().hints.remaining).toBe(2)

    // Button changes to "View Hint" and reopens without deducting another credit
    fireEvent.click(within(dialog).getByRole('button', { name: 'View Hint' }))
    expect(screen.getByRole('dialog', { name: 'Chef’s Guiding Clue' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }))
    expect(engine.getState().hints.remaining).toBe(2)

    // Complete classification and advance to Stage 2 -> distinct hint modal without costing a credit
    const evidenceButtons = within(dialog).getAllByRole('button', { name: /^Evidence / })
    const zone = (name: RegExp) => within(dialog).getByRole('region', { name })
    evidenceButtons.forEach((btn, idx) => {
      fireEvent.click(btn)
      if (idx === 1) {
        fireEvent.click(within(zone(/Insufficient evidence/)).getByRole('button', { name: /place .* here/ }))
        const missingDialog = screen.getByRole('dialog', { name: 'What is missing?' })
        fireEvent.click(within(missingDialog).getAllByRole('radio')[0])
        fireEvent.click(within(missingDialog).getByRole('button', { name: 'Save' }))
      } else {
        fireEvent.click(within(zone(/Supporting evidence/)).getByRole('button', { name: /place .* here/ }))
      }
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirm Classification' }))

    fireEvent.click(within(dialog).getByRole('button', { name: 'Stage Hint (Included)' }))
    const hintModal2 = screen.getByRole('dialog', { name: 'Chef’s Guiding Clue' })
    expect(within(hintModal2).getByText('Rate clue 2')).toBeInTheDocument()
    fireEvent.click(within(hintModal2).getByRole('button', { name: 'Got it' }))
    expect(engine.getState().hints.remaining).toBe(2)

    // Finish Rate + Defend -> Feedback renders full-width without Customer sidebar
    fireEvent.click(within(dialog).getByRole('radio', { name: /^Partially Achieved/ }))
    fireEvent.click(within(dialog).getByRole('button', { name: 'Confirm Rating' }))
    const radios = within(dialog).getAllByRole('radio')
    fireEvent.click(radios[0])
    fireEvent.click(radios[radios.length - 1])
    fireEvent.click(within(dialog).getByRole('button', { name: 'Answer the Customer' }))

    expect(within(dialog).queryByRole('complementary', { name: 'Customer' })).toBeNull()
  })
})
