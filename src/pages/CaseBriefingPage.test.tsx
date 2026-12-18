import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { CaseBriefingPage } from './CaseBriefingPage'

describe('CaseBriefingPage', () => {
  it('displays the Friday Feast incident summary, timeline, and assessor role actions', () => {
    const onEnterKitchen = vi.fn()
    const onOpenDossier = vi.fn()
    const onGoHome = vi.fn()

    render(
      <CaseBriefingPage
        onEnterKitchen={onEnterKitchen}
        onOpenDossier={onOpenDossier}
        onGoHome={onGoHome}
      />,
    )

    expect(
      screen.getByRole('heading', {
        name: /Friday Feast Multi-Coupon Stacking & 0-TL Orders Incident/,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Mon 09:30/)).toBeInTheDocument()
    expect(screen.getByText(/Fri 11:30 – 20:15/)).toBeInTheDocument()
    expect(screen.getByText(/Your Role as TMMi v2\.0 Level 2 Assessor/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Open Full Company Dossier/ }))
    expect(onOpenDossier).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: /Enter the Kitchen \(Start Station 1\)/ }))
    expect(onEnterKitchen).toHaveBeenCalledOnce()

    fireEvent.click(screen.getByRole('button', { name: /Main Menu/ }))
    expect(onGoHome).toHaveBeenCalledOnce()
  })
})
