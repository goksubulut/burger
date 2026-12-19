import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { orders as realOrders } from '../data/content'
import { createSessionStore, STORAGE_KEY, type StorageLike } from '../storage'
import {
  resolveQuestionsByIds,
  type AssessmentQuestion,
} from './assessment/questions'
import { LearningFlow } from './LearningFlow'

function createMemoryStorage(): StorageLike {
  const data = new Map<string, string>()
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
  }
}

function answerAllQuestions(
  questions: AssessmentQuestion[],
  pickCorrect: boolean,
  submitButtonPattern: RegExp,
) {
  questions.forEach((q, idx) => {
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Question ${idx + 1}`) }))
    const option = pickCorrect
      ? q.options.find((o) => o.id === q.correctOptionId)!
      : q.options.find((o) => o.id !== q.correctOptionId)!
    fireEvent.click(screen.getByRole('radio', { name: option.label }))
  })
  fireEvent.click(screen.getByRole('button', { name: submitButtonPattern }))
}

function completeCurrentOrderInOverworld(orderIndex: number) {
  const order = realOrders[orderIndex]

  // Open active station in the 2D Kitchen Overworld
  fireEvent.click(screen.getByRole('button', { name: new RegExp(`Open Station ${orderIndex + 1}`) }))

  const modal = screen.getByRole('dialog')
  const zone = (name: RegExp) => within(modal).getByRole('region', { name })

  // Classify every evidence card in the current order
  order.evidence.forEach((ev, idx) => {
    fireEvent.click(within(modal).getByRole('button', { name: new RegExp(`^Evidence .*${ev.title}`) }))
    if (idx === 1) {
      fireEvent.click(within(zone(/Insufficient evidence/)).getByRole('button', { name: /place .* here/ }))
      const missingDialog = screen.getByRole('dialog', { name: 'What is missing?' })
      fireEvent.click(within(missingDialog).getByLabelText(order.missingInfoOptions[0].label))
      fireEvent.click(within(missingDialog).getByRole('button', { name: 'Save' }))
    } else if (idx === 2) {
      fireEvent.click(within(zone(/Irrelevant evidence/)).getByRole('button', { name: /place .* here/ }))
    } else {
      fireEvent.click(within(zone(/Supporting evidence/)).getByRole('button', { name: /place .* here/ }))
    }
  })

  fireEvent.click(within(modal).getByRole('button', { name: 'Confirm Classification' }))

  // Rate goal
  fireEvent.click(within(modal).getByRole('radio', { name: /^Partially Achieved/ }))
  fireEvent.click(within(modal).getByRole('button', { name: 'Confirm Rating' }))

  // Defend against customer objection
  const firstEvidence = order.evidence[0]
  fireEvent.click(
    within(modal).getByRole('radio', { name: `${firstEvidence.id} ${firstEvidence.title}` }),
  )
  fireEvent.click(within(modal).getByRole('radio', { name: order.objection.justifications[0].label }))
  fireEvent.click(within(modal).getByRole('button', { name: 'Answer the Customer' }))

  // Return to kitchen and advance to next station (or unlock Service Pass after station 6)
  fireEvent.click(within(modal).getByRole('button', { name: /Return to Kitchen →/ }))
}

describe('LearningFlow end-to-end', () => {
  // Plays all 6 stations in jsdom: about 3s locally, longer on CI runners.
  it('completes the entire single-player journey from Main Menu through Overworld 6 stations and Service Pass to Results & Home', () => {
    const storage = createMemoryStorage()
    const store = createSessionStore({ storage })
    render(<LearningFlow store={store} />)

    // 1. Main Menu -> How to Play -> Company Dossier -> Back to Menu
    expect(screen.getByRole('button', { name: /Start Shift/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Read How to Play/ }))
    expect(screen.getByRole('heading', { name: 'How Each Order Works' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Read Company Dossier/ }))
    expect(screen.getByText(/Test Kitchen Delivery Platform/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Back to Menu/ }))
    expect(screen.getByRole('button', { name: /Start Shift/ })).toBeInTheDocument()

    // 2. Start Shift -> 8-question Pre-test (pick incorrect to verify positive learning gain)
    fireEvent.click(screen.getByRole('button', { name: /Start Shift/ }))
    expect(screen.getByRole('heading', { name: 'Before You Enter the Kitchen' })).toBeInTheDocument()
    const drawnPre = resolveQuestionsByIds(store.getSession().preTest.questionIds, 'pre-test')
    answerAllQuestions(drawnPre, false, /Finish Pre-test & Start Orders/)

    // 2a. Company Dossier (single source of truth) appears right after Pre-test -> Enter the Kitchen
    expect(screen.getByText(/Test Kitchen Delivery Platform/)).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: /Friday Feast Multi-Coupon Stacking & 0-TL Orders Incident/,
      }),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /How to Play/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Enter the Kitchen \(Start Station 1\)/ }))

    // 2b. First-time interactive Chef Onboarding modal appears over the Kitchen Overworld
    const onboarding = screen.getByRole('dialog', { name: 'Chef’s 15-Second Briefing' })
    fireEvent.click(within(onboarding).getByRole('button', { name: 'Next' }))
    fireEvent.click(within(onboarding).getByRole('button', { name: /Back to Grill/ }))
    expect(within(onboarding).getByRole('status')).toHaveTextContent(/Spot on!/)
    fireEvent.click(within(onboarding).getByRole('button', { name: 'Next' }))
    fireEvent.click(within(onboarding).getByRole('button', { name: 'Let’s Cook!' }))

    // 3. Complete all 6 sequential stations in the 2D Kitchen Overworld
    for (let i = 0; i < realOrders.length; i += 1) {
      expect(screen.getByRole('region', { name: '2D Kitchen Overworld' })).toBeInTheDocument()
      completeCurrentOrderInOverworld(i)
    }

    // 3b. Interact with unlocked Service Pass -> celebratory handoff -> Receipt-style Post-test
    fireEvent.click(screen.getByRole('button', { name: /Serve Burger \(E\)/ }))
    const handoff = screen.getByRole('dialog', { name: 'Order Up! Ready to Serve the Customer' })
    expect(within(handoff).queryByRole('button', { name: 'Back to Kitchen' })).toBeNull()
    fireEvent.click(
      within(handoff).getByRole('button', { name: /Serve & Start Audit Receipt \(Post-test\)/ }),
    )

    // 4. Kitchen Audit Receipt Post-test -> answer all correctly
    expect(screen.getByText('KITCHEN AUDIT RECEIPT')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Final Check After Service' })).toBeInTheDocument()
    const drawnPost = resolveQuestionsByIds(store.getSession().postTest.questionIds, 'post-test')
    answerAllQuestions(drawnPost, true, /Submit Post-test & View Results/)

    // 5. Results screen shows K1/K2/K3, learning gain (+8), TAMAR verdict, Certificate, and Session ID
    expect(screen.getByRole('heading', { name: 'Your TMMi Level 2 Results' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Level 2 Assessment Verdict' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Certified TMMi Burger Chef' })).toBeInTheDocument()
    expect(screen.getByText('0/8')).toBeInTheDocument()
    expect(screen.getByText('8/8')).toBeInTheDocument()
    expect(screen.getByText(/Gain: \+8 \(\+100 pts\)/)).toBeInTheDocument()
    expect(screen.getByText(/Anonymous Session ID: tk-/)).toBeInTheDocument()

    // 6. Regression test: Returning to Main Menu from ResultsPage lands cleanly on Home (no Pre-test redirect)
    fireEvent.click(screen.getByRole('button', { name: /Back to Main Menu/ }))
    expect(screen.getByRole('heading', { name: /Evidence Sorting in the Test Kitchen/ })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'View Results' }).length).toBeGreaterThanOrEqual(1)
    expect(screen.queryByRole('heading', { name: 'Before You Enter the Kitchen' })).toBeNull()

    // Can return cleanly back to Results via View Results, then restart
    fireEvent.click(screen.getAllByRole('button', { name: 'View Results' })[0])
    expect(screen.getByRole('heading', { name: 'Your TMMi Level 2 Results' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Play Again/ }))
    const dialog = screen.getByRole('dialog', { name: 'Start a new run?' })
    fireEvent.click(within(dialog).getByRole('button', { name: /Reset & Play Again/ }))
    expect(screen.getByRole('heading', { name: 'Before You Enter the Kitchen' })).toBeInTheDocument()
    expect(screen.getByText('0/8 answered')).toBeInTheDocument()
  }, 30_000)

  it('persists and resumes mid-pre-test and mid-order across reloads', () => {
    const storage = createMemoryStorage()

    // First mount: start pre-test and answer 3 questions
    const initialStore = createSessionStore({ storage })
    const { unmount } = render(<LearningFlow store={initialStore} />)
    fireEvent.click(screen.getByRole('button', { name: /Start Shift/ }))
    const drawnPre = resolveQuestionsByIds(initialStore.getSession().preTest.questionIds, 'pre-test')
    for (let i = 0; i < 3; i += 1) {
      const q = drawnPre[i]
      fireEvent.click(screen.getByRole('button', { name: new RegExp(`^Question ${i + 1}`) }))
      fireEvent.click(screen.getByRole('radio', { name: q.options[0].label }))
    }
    unmount()

    // Second mount (simulated reload): resumes directly in pre-test with 3/8 answered
    const second = render(<LearningFlow store={createSessionStore({ storage })} />)
    expect(screen.getByText('3/8 answered')).toBeInTheDocument()

    // Finish pre-test, proceed through unified Company Dossier, skip onboarding, open Station 1, and place 1 card on Order 1
    answerAllQuestions(drawnPre, true, /Finish Pre-test & Start Orders/)
    fireEvent.click(screen.getByRole('button', { name: /Enter the Kitchen \(Start Station 1\)/ }))
    const onboarding = screen.getByRole('dialog', { name: 'Chef’s 15-Second Briefing' })
    fireEvent.click(within(onboarding).getByRole('button', { name: 'Skip' }))

    fireEvent.click(screen.getByRole('button', { name: /Open Station 1/ }))
    const modal = screen.getByRole('dialog')
    const firstCard = realOrders[0].evidence[0]
    fireEvent.click(
      within(modal).getByRole('button', { name: new RegExp(`^Evidence .*${firstCard.title}`) }),
    )
    const burgerZone = within(modal).getByRole('region', { name: /Supporting evidence/ })
    fireEvent.click(within(burgerZone).getByRole('button', { name: /place .* here/ }))
    second.unmount()

    // Third mount (simulated reload mid-order): onboarding stays dismissed, modal resumes open, card is placed
    render(<LearningFlow store={createSessionStore({ storage })} />)
    expect(screen.queryByRole('dialog', { name: 'Chef’s 15-Second Briefing' })).toBeNull()
    const reloadedModal = screen.getByRole('dialog')
    const reloadedBurger = within(reloadedModal).getByRole('region', { name: /Supporting evidence/ })
    expect(within(reloadedBurger).getByText(firstCard.title)).toBeInTheDocument()
  })

  it('recovers safely to Main Menu when localStorage contains corrupted JSON', () => {
    const storage = createMemoryStorage()
    storage.setItem(STORAGE_KEY, '{corrupt-json')

    render(<LearningFlow store={createSessionStore({ storage })} />)
    expect(screen.getByRole('button', { name: /Start Shift/ })).toBeInTheDocument()
  })
})
