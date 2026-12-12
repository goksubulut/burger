import type { IngredientName } from '../../assets'

/** Ingredients that can be stacked in the burger, with their look in the stack. */
export interface LayerSpec {
  /** Image width relative to the burger width. */
  width: number
  /** Visible thickness of the layer, relative to the burger width. */
  step: number
}

export const layerSpecs: Partial<Record<IngredientName, LayerSpec>> = {
  patty: { width: 0.94, step: 0.2 },
  cheese: { width: 1.02, step: 0.12 },
  tomato: { width: 0.86, step: 0.13 },
  lettuce: { width: 1.04, step: 0.14 },
  bacon: { width: 1.0, step: 0.12 },
  onion: { width: 0.84, step: 0.12 },
  pickle: { width: 0.8, step: 0.12 },
  egg: { width: 0.92, step: 0.14 },
  mushroom: { width: 0.86, step: 0.14 },
}

const fallbackOrder: IngredientName[] = ['patty', 'cheese', 'lettuce', 'tomato', 'onion', 'pickle', 'bacon', 'mushroom', 'egg']

/**
 * Evidence data may use non-food illustrations (document, stamp…).
 * Map those to a food layer deterministically from the card id, so the burger
 * still looks like a burger. The mapping never depends on the answer.
 */
export function layerIngredient(ingredient: string, cardId: string): IngredientName {
  if (ingredient in layerSpecs) return ingredient as IngredientName
  let hash = 0
  for (const ch of cardId) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return fallbackOrder[hash % fallbackOrder.length]
}

export const BUN_TOP = { width: 1.0, step: 0.42 }
export const BUN_BOTTOM = { width: 0.98, step: 0.3 }

/** Natural stack height in burger-widths. */
export function stackHeight(ingredients: IngredientName[]): number {
  return BUN_TOP.step + BUN_BOTTOM.step + ingredients.reduce((h, i) => h + (layerSpecs[i]?.step ?? 0.14), 0) + 0.32
}
