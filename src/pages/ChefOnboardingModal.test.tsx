import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ChefOnboardingModal } from './ChefOnboardingModal'

describe('ChefOnboardingModal', () => {
  it('walks through all 3 slides with interactive mini-practice feedback and completes', () => {
    const onComplete = vi.fn()
    const onSkip = vi.fn()

    render(<ChefOnboardingModal open onComplete={onComplete} onSkip={onSkip} />)

    const dialog = screen.getByRole('dialog', { name: 'Chef’s 15-Second Briefing' })
    expect(within(dialog).getByRole('heading', { name: 'Welcome to the Pass!' })).toBeInTheDocument()

    // Slide 2: interactive mini-practice
    fireEvent.click(within(dialog).getByRole('button', { name: 'Next' }))
    expect(within(dialog).getByRole('heading', { name: 'Try One Card!' })).toBeInTheDocument()

    // Wrong choice gives gentle coaching
    fireEvent.click(within(dialog).getByRole('button', { name: /Add to Burger/ }))
    expect(within(dialog).getByRole('status')).toHaveTextContent(/Careful, Chef!/)

    // Best choice gives positive confirmation
    fireEvent.click(within(dialog).getByRole('button', { name: /Back to Grill/ }))
    expect(within(dialog).getByRole('status')).toHaveTextContent(/Spot on!/)

    // Slide 3: ready to cook
    fireEvent.click(within(dialog).getByRole('button', { name: 'Next' }))
    expect(within(dialog).getByRole('heading', { name: 'You’re Ready to Cook!' })).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Let’s Cook!' }))
    expect(onComplete).toHaveBeenCalledOnce()
    expect(onSkip).not.toHaveBeenCalled()
  })

  it('calls onSkip immediately when Skip is clicked', () => {
    const onComplete = vi.fn()
    const onSkip = vi.fn()

    render(<ChefOnboardingModal open onComplete={onComplete} onSkip={onSkip} />)
    const dialog = screen.getByRole('dialog', { name: 'Chef’s 15-Second Briefing' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Skip' }))

    expect(onSkip).toHaveBeenCalledOnce()
    expect(onComplete).not.toHaveBeenCalled()
  })
})
