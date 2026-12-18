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
      fireEvent.click(within(zone(/Back to Grill/)).getByRole('button', { name: /place .* here/ }))
      const missingDialog = screen.getByRole('dialog', { name: 'What is missing?' })
      const radios = within(missingDialog).getAllByRole('radio')
      fireEvent.click(radios[0])
      fireEvent.click(within(missingDialog).getByRole('button', { name: 'Save' }))
    } else {
      fireEvent.click(within(zone(/Add to Burger/)).getByRole('button', { name: /place .* here/ }))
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

    // Solve Order 1 and return to kitchen -> Station 2 unlocks
    solveActiveOrderInModal()
    fireEvent.click(screen.getByRole('button', { name: /Return to Kitchen → Next Station/ }))

    expect(screen.queryByRole('article', { name: 'Order 1 of 6' })).toBeNull()
    expect(screen.getByRole('button', { name: /Station 1: Grill \/ Patty.*completed/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /Station 2: Prep Board.*active/ })).toBeEnabled()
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
    fireEvent.click(
      within(handoff).getByRole('button', { name: /Serve & Start Audit Receipt \(Post-test\)/ }),
    )
    expect(onServeCustomer).toHaveBeenCalledOnce()
  })
})
