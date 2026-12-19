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

const card = (title: string) => screen.getByRole('button', { name: new RegExp(`^Evidence .*${title}`) })
const zone = (name: RegExp) => screen.getByRole('region', { name })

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
    expect(zone(/Add to Burger/)).toBeInTheDocument()
    expect(zone(/Back to Grill/)).toBeInTheDocument()
    expect(zone(/Discard/)).toBeInTheDocument()
    order.evidence.forEach((e) => expect(card(e.title)).toBeInTheDocument())
    expect(screen.getByRole('img', { name: /Customer looks neutral/ })).toBeInTheDocument()
  })

  it('classifies by selecting a card and then a zone', () => {
    const engine = setup()
    const first = engine.getState().order.evidence[0]
    fireEvent.click(card(first.title))
    expect(card(first.title)).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(within(zone(/Discard/)).getByRole('button', { name: /place .* here/ }))
    expect(engine.getState().decision.classifications[first.id]).toBe('trash')
    // card leaves the tray and appears in the zone
    expect(screen.queryByRole('button', { name: new RegExp(`^Evidence .*${first.title}`) })).toBeNull()
    expect(within(zone(/Discard/)).getByText(first.title)).toBeInTheDocument()
  })

  it('classifies with keyboard shortcuts 1/2/3', () => {
    const engine = setup()
    const first = engine.getState().order.evidence[0]
    const el = card(first.title)
    el.focus()
    fireEvent.keyDown(el, { key: 'Enter' })
    fireEvent.keyDown(window, { key: '1' })
    expect(engine.getState().decision.classifications[first.id]).toBe('burger')
  })

  it('zones are inactive until a card is selected', () => {
    setup()
    expect(within(zone(/Add to Burger/)).getByRole('button', { name: 'Add to Burger' })).toBeDisabled()
  })

  it('moves a card back to the tray (undo) without losing or duplicating it', () => {
    const engine = setup()
    const first = engine.getState().order.evidence[0]
    act(() => engine.classify(first.id, 'burger'))
    fireEvent.click(screen.getByRole('button', { name: `Return ${first.title} to the tray` }))
    expect(engine.getState().decision.classifications[first.id]).toBeUndefined()
    expect(screen.getAllByText(first.title)).toHaveLength(1)
  })

  it('shows burger cards as compact pills with a burger layer each', () => {
    const engine = setup()
    const [a, b] = engine.getState().order.evidence
    act(() => engine.classify(a.id, 'burger'))
    act(() => engine.classify(b.id, 'burger'))
    const burger = zone(/Add to Burger/)
    expect(within(burger).getByTitle(a.title)).toBeInTheDocument()
    expect(within(burger).getByRole('button', { name: `Return ${b.title} to the tray` })).toBeInTheDocument()
    expect(burger.querySelectorAll('[data-layer]')).toHaveLength(2)
  })

  it('moving a card between zones keeps it in exactly one zone', () => {
    const engine = setup()
    const first = engine.getState().order.evidence[0]
    act(() => engine.classify(first.id, 'burger'))
    act(() => engine.classify(first.id, 'trash'))
    expect(within(zone(/Add to Burger/)).queryByText(first.title)).toBeNull()
    expect(within(zone(/Discard/)).getByText(first.title)).toBeInTheDocument()
  })

  it('asks for missing info when a card goes to the grill', () => {
    const engine = setup()
    const { evidence, missingInfoOptions } = engine.getState().order
    fireEvent.click(card(evidence[0].title))
    fireEvent.click(within(zone(/Back to Grill/)).getByRole('button', { name: /place .* here/ }))
    const dialog = screen.getByRole('dialog', { name: 'What is missing?' })
    fireEvent.click(within(dialog).getByLabelText(missingInfoOptions[2].label))
    fireEvent.click(within(dialog).getByRole('button', { name: 'Save' }))
    expect(engine.getState().decision.missingInfo[evidence[0].id]).toBe(missingInfoOptions[2].id)
    expect(within(zone(/Back to Grill/)).getByText(`Missing: ${missingInfoOptions[2].label}`)).toBeInTheDocument()
  })

  it('keeps Confirm disabled until every card is classified, then moves to rating', () => {
    const engine = setup()
    expect(screen.getByRole('button', { name: 'Confirm Classification' })).toBeDisabled()
    act(() => classifyAll(engine))
    const confirm = screen.getByRole('button', { name: 'Confirm Classification' })
    expect(confirm).toBeEnabled()
    expect(screen.getByText(/Every card is on the station/)).toBeInTheDocument()
    fireEvent.click(confirm)
    expect(screen.getByText('How well is the goal achieved?')).toBeInTheDocument()
  })

  it('rates the goal: choose, change, then confirm sends the rating to the engine', () => {
    const engine = setup()
    act(() => {
      classifyAll(engine)
      engine.confirmClassification()
    })
    const confirm = screen.getByRole('button', { name: 'Confirm Rating' })
    expect(confirm).toBeDisabled()
    expect(screen.getAllByRole('radio')).toHaveLength(engine.getState().ratingOptions.length)

    fireEvent.click(screen.getByRole('radio', { name: /Partially Achieved/ }))
    expect(screen.getByRole('radio', { name: /Partially Achieved/ })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: /Largely Achieved/ }))
    expect(screen.getByRole('radio', { name: /Partially Achieved/ })).not.toBeChecked()
    expect(engine.getState().decision.rating).toBeUndefined()

    fireEvent.click(confirm)
    expect(engine.getState().decision.rating).toBe('largely-achieved')
    expect(engine.getState().phase).toBe('defend')
  })

  it('shows the classification summary while rating', () => {
    const engine = setup()
    act(() => {
      classifyAll(engine)
      engine.confirmClassification()
    })
    const summary = screen.getByRole('list', { name: 'Your classification' })
    expect(summary).toHaveTextContent('3 supporting')
    expect(summary).toHaveTextContent('1 insufficient')
    expect(summary).toHaveTextContent('0 irrelevant')
  })

  it('defends the decision: pick a record and a reasoning, then answer the customer', () => {
    const engine = setup()
    act(() => {
      classifyAll(engine)
      engine.confirmClassification()
      engine.submitRating('partially-achieved')
    })
    const objection = engine.getState().objection!
    expect(screen.getAllByText(objection.customerLine).length).toBeGreaterThan(0)
    const submit = screen.getByRole('button', { name: 'Answer the Customer' })
    expect(submit).toBeDisabled()

    const [first, second] = objection.evidenceOptions
    fireEvent.click(screen.getByRole('radio', { name: `${first.id} ${first.title}` }))
    fireEvent.click(screen.getByRole('radio', { name: `${second.id} ${second.title}` }))
    expect(screen.getByRole('radio', { name: `${first.id} ${first.title}` })).not.toBeChecked()
    expect(submit).toBeDisabled()

    fireEvent.click(screen.getByRole('radio', { name: objection.justifications[2].label }))
    expect(submit).toBeEnabled()
    fireEvent.click(submit)
    expect(engine.getState().decision.defense).toEqual({
      evidenceId: second.id,
      justificationId: objection.justifications[2].id,
    })
    expect(engine.getState().phase).toBe('feedback')
    expect(screen.getByAltText(/Customer looks (happy|disappointed)/)).toBeInTheDocument()
  })

  it('shows expert feedback with the score, opens rows and moves to the next order', () => {
    const engine = setup()
    act(() => {
      classifyAll(engine)
      engine.confirmClassification()
      engine.submitRating('partially-achieved')
      const o = engine.getState().objection!
      engine.submitDefense({ evidenceId: o.evidenceOptions[0].id, justificationId: o.justifications[0].id })
    })
    const { feedback, order } = engine.getState()
    expect(screen.getByRole('img', { name: `Order score: ${feedback!.score.earned} of ${feedback!.score.max}` })).toBeInTheDocument()

    for (const e of order.evidence) expect(screen.getByRole('button', { name: new RegExp(e.title) })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Your answer to the customer/ })).toBeInTheDocument()

    const ratingRow = screen.getByRole('button', { name: /Goal rating/ })
    fireEvent.click(ratingRow)
    expect(ratingRow).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(feedback!.rating.explanation)).toBeInTheDocument()
    expect(screen.getAllByText(feedback!.rating.reference.reference, { exact: false }).length).toBeGreaterThan(0)

    fireEvent.click(screen.getByRole('button', { name: 'Next Order' }))
    expect(engine.getState().order.number).toBe(2)
    expect(screen.getByText('Sort the evidence')).toBeInTheDocument()
  })

  it('opens the recipe and ticks the checklist item', () => {
    setup()
    fireEvent.click(screen.getByRole('button', { name: /Recipe card/ }))
    expect(screen.getByRole('dialog', { name: 'Mock process area 1' })).toBeInTheDocument()
    expect(screen.getByText('Review order and recipe').closest('li')).toHaveTextContent('(done)')
  })

  it('uses a hint and shows it', () => {
    const engine = setup()
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }))
    expect(screen.getByText(engine.getState().hints.current!)).toBeInTheDocument()
    expect(screen.getByText('2 of 3 hints left')).toBeInTheDocument()
  })

  it('opens the chef hint, closes it, and reopens the last hint', () => {
    const engine = setup()
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }))
    const dialog = screen.getByRole('dialog', { name: 'Chef’s hint' })
    expect(within(dialog).getByText(engine.getState().hints.current!)).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    fireEvent.click(screen.getByRole('button', { name: 'Read the hint again' }))
    expect(screen.getByRole('dialog', { name: 'Chef’s hint' })).toBeInTheDocument()
    expect(engine.getState().hints.remaining).toBe(2)
  })

  it('disables Ask when no hints are left', () => {
    const engine = setup()
    act(() => {
      engine.requestHint()
      engine.requestHint()
      engine.requestHint()
    })
    expect(screen.getByRole('button', { name: 'Ask' })).toBeDisabled()
    expect(screen.getByText('No hints left')).toBeInTheDocument()
    expect(screen.getByText('0 of 3 hints left')).toBeInTheDocument()
  })

  it('rests hints during feedback', () => {
    const engine = setup()
    act(() => {
      classifyAll(engine)
      engine.confirmClassification()
      engine.submitRating('partially-achieved')
      const o = engine.getState().objection!
      engine.submitDefense({ evidenceId: o.evidenceOptions[0].id, justificationId: o.justifications[0].id })
    })
    expect(screen.getByRole('button', { name: 'Ask' })).toBeDisabled()
    expect(screen.getByText('Hints rest during feedback')).toBeInTheDocument()
  })

  it('opens the full evidence record modal from both the tray and a placed zone chip', () => {
    const engine = setup()
    const first = engine.getState().order.evidence[0]

    // Open full record from tray without selecting the card
    fireEvent.click(screen.getByRole('button', { name: `Read full record ${first.id}` }))
    const trayDialog = screen.getByRole('dialog', { name: first.title })
    expect(within(trayDialog).getByText(first.text)).toBeInTheDocument()
    expect(card(first.title)).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(within(trayDialog).getByRole('button', { name: 'Close' }))

    // Place card in burger and inspect it from the compact pill
    act(() => engine.classify(first.id, 'burger'))
    const burger = zone(/Add to Burger/)
    fireEvent.click(
      within(burger).getByRole('button', { name: `Read full record ${first.id}: ${first.title}` }),
    )
    const placedDialog = screen.getByRole('dialog', { name: first.title })
    expect(within(placedDialog).getByText(first.text)).toBeInTheDocument()
    expect(engine.getState().decision.classifications[first.id]).toBe('burger')
  })

  it('shows the 1–6 Kitchen Station bar and dismissible Order 1 Quick Guide', () => {
    const engine = createMockEngine()
    const onDismiss = () => {}
    render(
      <GameEngineContext.Provider value={engine}>
        <GameScreen quickGuide={{ onDismiss }} />
      </GameEngineContext.Provider>,
    )

    const stations = screen.getByRole('list', { name: 'Kitchen stations' })
    expect(within(stations).getAllByRole('listitem')).toHaveLength(6)
    expect(screen.getByText(/Station 1: 2\.1 Test Policy & Strategy \(active\)/)).toBeInTheDocument()
    expect(screen.getByText(/Station 2: 2\.6 Implementation & Habit \(locked\)/)).toBeInTheDocument()

    const guide = screen.getByRole('region', { name: 'Station quick guide' })
    expect(guide).toHaveTextContent(/1\. Classify each evidence card below/)
    expect(within(guide).getByRole('button', { name: 'Dismiss quick guide' })).toBeInTheDocument()
  })

  it('displays TAMAR percentage bands, helper note, stakeholder role, and dish outcome on feedback', () => {
    const engine = setup()
    act(() => {
      classifyAll(engine)
      engine.confirmClassification()
    })
    expect(screen.getByText('0–25%')).toBeInTheDocument()
    expect(screen.getByText('>25–60%')).toBeInTheDocument()
    expect(screen.getByText('>60–85%')).toBeInTheDocument()
    expect(screen.getByText('>85–100%')).toBeInTheDocument()
    expect(
      screen.getByText('Percentages reflect evidence-backed practice consistency—not test pass rates.'),
    ).toBeInTheDocument()

    act(() => {
      engine.submitRating('partially-achieved')
    })
    expect(screen.getByText('Company Stakeholder')).toBeInTheDocument()

    act(() => {
      const o = engine.getState().objection!
      engine.submitDefense({ evidenceId: o.evidenceOptions[0].id, justificationId: o.justifications[0].id })
    })
    expect(screen.getByRole('region', { name: 'Dish outcome' })).toBeInTheDocument()
    expect(screen.getByText('Half-Assembled Burger')).toBeInTheDocument()
  })
})
