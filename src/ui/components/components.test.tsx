import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button, IconButton, Modal, ProgressBar, StepProgress, Tooltip } from '.'

describe('Button', () => {
  it('calls onClick', () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Confirm</Button>)
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('is disabled and busy while loading', () => {
    const onClick = vi.fn()
    render(<Button loading onClick={onClick}>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('defaults to type="button"', () => {
    render(<Button>Go</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })
})

describe('IconButton', () => {
  it('has an accessible name', () => {
    render(<IconButton icon="settings" label="Settings" />)
    expect(screen.getByRole('button', { name: 'Settings' })).toBeInTheDocument()
  })
})

describe('ProgressBar', () => {
  it('exposes value and clamps it', () => {
    render(<ProgressBar value={9} max={4} label="Cards classified" />)
    const bar = screen.getByRole('progressbar', { name: 'Cards classified' })
    expect(bar).toHaveAttribute('aria-valuenow', '4')
    expect(bar).toHaveAttribute('aria-valuemax', '4')
  })

  it('marks the current step', () => {
    render(<StepProgress current={2} total={6} label="Order progress" />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(6)
    expect(items[1]).toHaveAttribute('aria-current', 'step')
  })
})

describe('Tooltip', () => {
  it('links the trigger to the tooltip and shows it on focus', () => {
    render(
      <Tooltip content="Helpful text">
        <button>Trigger</button>
      </Tooltip>,
    )
    const trigger = screen.getByRole('button', { name: 'Trigger' })
    const tip = screen.getByRole('tooltip', { hidden: true })
    expect(trigger).toHaveAttribute('aria-describedby', tip.id)
    fireEvent.focus(trigger)
    expect(tip).toHaveAttribute('data-open')
  })
})

describe('Modal', () => {
  it('renders title and closes from the close button', () => {
    const onClose = vi.fn()
    render(
      <Modal open onClose={onClose} title="Recipe">
        Body
      </Modal>,
    )
    expect(screen.getByRole('dialog', { name: 'Recipe' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('closes on Escape (cancel) only when dismissible', () => {
    const onClose = vi.fn()
    const { rerender } = render(
      <Modal open onClose={onClose} title="Recipe" dismissible={false}>
        Body
      </Modal>,
    )
    const dialog = screen.getByRole('dialog', { hidden: true })
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(onClose).not.toHaveBeenCalled()
    rerender(
      <Modal open onClose={onClose} title="Recipe">
        Body
      </Modal>,
    )
    fireEvent(dialog, new Event('cancel', { cancelable: true }))
    expect(onClose).toHaveBeenCalledOnce()
  })
})
