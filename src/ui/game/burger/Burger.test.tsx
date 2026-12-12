import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Burger } from './Burger'
import { layerIngredient, layerSpecs, stackHeight } from './layers'

describe('layerIngredient', () => {
  it('keeps food ingredients as they are', () => {
    expect(layerIngredient('cheese', 'E1')).toBe('cheese')
  })

  it('maps non-food art to a food layer, the same way every time', () => {
    const a = layerIngredient('document', 'E21')
    expect(a in layerSpecs).toBe(true)
    expect(layerIngredient('document', 'E21')).toBe(a)
  })

  it('grows the stack height with each layer', () => {
    expect(stackHeight(['patty', 'cheese'])).toBeGreaterThan(stackHeight(['patty']))
  })
})

describe('Burger', () => {
  it('draws one layer per card between the buns and is hidden from screen readers', () => {
    const { container } = render(
      <Burger
        layers={[
          { id: 'E1', ingredient: 'patty' },
          { id: 'E2', ingredient: 'cheese' },
        ]}
      />,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveAttribute('aria-hidden', 'true')
    expect(container.querySelectorAll('[data-layer]')).toHaveLength(2)
    expect(container.querySelector('[data-layer="patty"]')).not.toBeNull()
  })

  it('shows only the buns when empty', () => {
    const { container } = render(<Burger layers={[]} />)
    expect(container.querySelectorAll('[data-layer]')).toHaveLength(0)
    expect(container.querySelectorAll('img')).toHaveLength(2)
  })
})
