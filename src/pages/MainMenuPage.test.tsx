import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { createFreshSession, type SessionData } from '../storage'
import { MainMenuPage } from './MainMenuPage'

function makeSavedSession(): SessionData {
  const base = createFreshSession(() => '2026-12-12T10:00:00.000Z')
  return {
    ...base,
    resumeStage: 'game',
    hasVisitedHowToPlay: true,
    game: {
      ...base.game,
      currentOrderNumber: 3,
      totalOrders: 6,
      score: 11,
      actions: [{ type: 'requestHint', at: '2026-12-12T10:05:00.000Z' }],
    },
  }
}

describe('MainMenuPage', () => {
  it('renders fresh menu state with Start Shift and navigation cards', () => {
    const onStartNew = vi.fn()
    const onContinue = vi.fn()
    const onOpenHowToPlay = vi.fn()
    const onOpenDossier = vi.fn()

    render(
      <MainMenuPage
        session={createFreshSession()}
        onStartNew={onStartNew}
        onContinue={onContinue}
        onOpenHowToPlay={onOpenHowToPlay}
        onOpenDossier={onOpenDossier}
      />,
    )

    expect(screen.getByRole('img', { name: 'Test Kitchen' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Evidence Sorting in the Test Kitchen/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Continue Session/ })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /Start Shift/ }))
    expect(onStartNew).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: /Read How to Play/ }))
    expect(onOpenHowToPlay).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: /Open Company Dossier/ }))
    expect(onOpenDossier).toHaveBeenCalledOnce()
  })

  it('shows resume controls and confirms before resetting a saved session', () => {
    const onStartNew = vi.fn()
    const onContinue = vi.fn()

    render(
      <MainMenuPage
        session={makeSavedSession()}
        onStartNew={onStartNew}
        onContinue={onContinue}
        onOpenHowToPlay={vi.fn()}
        onOpenDossier={vi.fn()}
      />,
    )

    expect(screen.getByText('Order 3 of 6 · Current score: 11')).toBeInTheDocument()
    expect(screen.getByText('Reviewed')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Continue Session/ }))
    expect(onContinue).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: /Start New Session/ }))
    const dialog = screen.getByRole('dialog', { name: /Start a brand-new session/ })
    expect(dialog).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(onStartNew).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: /Start New Session/ }))
    const dialogAgain = screen.getByRole('dialog', { name: /Start a brand-new session/ })
    fireEvent.click(within(dialogAgain).getByRole('button', { name: /Reset & Start New/ }))
    expect(onStartNew).toHaveBeenCalledOnce()
  })

  it('shows View Results and Start New Shift when a session has reached results', () => {
    const onContinue = vi.fn()
    const base = makeSavedSession()
    const completed: SessionData = {
      ...base,
      resumeStage: 'results',
      game: { ...base.game, score: 29, maxScore: 32 },
    }

    render(
      <MainMenuPage
        session={completed}
        onStartNew={vi.fn()}
        onContinue={onContinue}
        onOpenHowToPlay={vi.fn()}
        onOpenDossier={vi.fn()}
      />,
    )

    expect(screen.getByText('Shift completed')).toBeInTheDocument()
    const viewResultsButtons = screen.getAllByRole('button', { name: 'View Results' })
    expect(viewResultsButtons.length).toBeGreaterThanOrEqual(1)
    fireEvent.click(viewResultsButtons[0])
    expect(onContinue).toHaveBeenCalledOnce()
    expect(screen.getByRole('button', { name: /Start New Shift/ })).toBeInTheDocument()
  })
})
