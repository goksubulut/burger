import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CompanyDossierPage } from './CompanyDossierPage'
import { HowToPlayPage } from './HowToPlayPage'

describe('HowToPlayPage', () => {
  it('walks through all 5 interactive steps and supports dossier/proceed navigation', () => {
    const onBack = vi.fn()
    const onOpenDossier = vi.fn()
    const onProceed = vi.fn()

    render(
      <HowToPlayPage
        onBack={onBack}
        onOpenDossier={onOpenDossier}
        onProceed={onProceed}
        proceedLabel="Start Pre-test"
      />,
    )

    expect(screen.getByRole('heading', { name: 'How Each Order Works' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Read the Order & Open the Recipe/ })).toBeInTheDocument()

    // Step 2: 3 classification zones
    fireEvent.click(screen.getByRole('button', { name: 'Next Step' }))
    expect(screen.getByText('Add to Burger')).toBeInTheDocument()
    expect(screen.getByText('Back to Grill')).toBeInTheDocument()
    expect(screen.getByText('Discard')).toBeInTheDocument()

    // Jump straight to Step 5: Hints & Score
    fireEvent.click(screen.getByRole('button', { name: '5. Hints & Score' }))
    expect(screen.getByRole('heading', { name: /Chef’s Choice Hints & Scoring/ })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Read Company Dossier/ }))
    expect(onOpenDossier).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: /Start Pre-test/ }))
    expect(onProceed).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(onBack).toHaveBeenCalledOnce()
  })
})

describe('CompanyDossierPage', () => {
  it('displays the company incident summary, timeline, top-bar How to Play, and all 6 TMMi process areas', () => {
    const onBack = vi.fn()
    const onOpenHowToPlay = vi.fn()
    const onProceed = vi.fn()

    render(
      <CompanyDossierPage
        onBack={onBack}
        onOpenHowToPlay={onOpenHowToPlay}
        onProceed={onProceed}
        proceedLabel="Enter the Kitchen (Start Station 1)"
      />,
    )

    expect(screen.getByText(/Before Your Shift: TMMi v2\.0 & TAMAR in 30 Seconds/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What is TMMi v2.0?' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'What is TAMAR?' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How to Judge Evidence' })).toBeInTheDocument()
    expect(screen.getByText(/Test Kitchen Delivery Platform/)).toBeInTheDocument()
    expect(screen.getByText(/Friday Feast Multi-Coupon Stacking/)).toBeInTheDocument()
    expect(screen.getByText(/2\.1 Test Policy and Strategy/)).toBeInTheDocument()
    expect(screen.getByText(/2\.5 Test Environment/)).toBeInTheDocument()
    expect(screen.queryByRole('note')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: /How to Play/ }))
    expect(onOpenHowToPlay).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: /Back to Menu/ }))
    expect(onBack).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: /Enter the Kitchen \(Start Station 1\)/ }))
    expect(onProceed).toHaveBeenCalledOnce()
  })
})
