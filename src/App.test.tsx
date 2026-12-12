import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { clearSession } from './storage'

describe('App', () => {
  beforeEach(() => {
    clearSession()
    window.history.replaceState({}, '', '/')
  })

  it('renders the main menu by default', () => {
    render(<App />)
    expect(screen.getByRole('img', { name: 'Test Kitchen' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Start Shift/ })).toBeInTheDocument()
  })

  it('renders the design system preview when ?ui-kit is set', () => {
    window.history.replaceState({}, '', '/?ui-kit')
    render(<App />)
    expect(screen.getByText(/Design system/)).toBeInTheDocument()
  })
})
