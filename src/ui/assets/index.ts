/**
 * Approved Test Kitchen artwork (converted to WebP).
 * Import URLs from here so asset paths work under the GitHub Pages base path.
 */

type UrlMap = Record<string, string>

function byName(modules: UrlMap): UrlMap {
  return Object.fromEntries(
    Object.entries(modules).map(([path, url]) => [path.split('/').pop()!.replace('.webp', ''), url]),
  )
}

const glob = (m: UrlMap) => byName(m)

export const icons = glob(
  import.meta.glob<string>('./icons/*.webp', { eager: true, query: '?url', import: 'default' }),
) as Record<IconName, string>

export const ingredients = glob(
  import.meta.glob<string>('./ingredients/*.webp', { eager: true, query: '?url', import: 'default' }),
) as Record<IngredientName, string>

export const characters = glob(
  import.meta.glob<string>('./characters/*.webp', { eager: true, query: '?url', import: 'default' }),
) as Record<CharacterName, string>

export const backgrounds = glob(
  import.meta.glob<string>('./backgrounds/*.webp', { eager: true, query: '?url', import: 'default' }),
) as Record<'restaurant', string>

export const branding = glob(
  import.meta.glob<string>('./branding/*.webp', { eager: true, query: '?url', import: 'default' }),
) as Record<'logo', string>

export type IconName =
  | 'approved' | 'back' | 'burger' | 'checklist' | 'chef_hat' | 'correct' | 'dialogue'
  | 'evidence' | 'feedback' | 'grill' | 'help' | 'hint' | 'home' | 'incorrect' | 'info'
  | 'lock' | 'magnifier' | 'next' | 'order' | 'play' | 'recipe' | 'results' | 'retry'
  | 'settings' | 'star' | 'target' | 'timer' | 'trash' | 'trophy' | 'warning'

export type IngredientName =
  | 'bacon' | 'bun_bottom' | 'bun_top' | 'checklist' | 'cheese' | 'document' | 'egg'
  | 'ketchup' | 'lettuce' | 'magnifier' | 'mushroom' | 'mustard' | 'onion' | 'patty'
  | 'pickle' | 'recipe_book' | 'stamp' | 'timer' | 'tomato' | 'tray'

export type ChefMood =
  | 'neutral' | 'excited' | 'curious' | 'thoughtful' | 'worried' | 'surprised' | 'happy'

export type CustomerMood =
  | 'neutral' | 'pleased' | 'skeptical' | 'objecting' | 'thoughtful' | 'disappointed' | 'satisfied'

export type CharacterName = `chef_${ChefMood}` | `customer_${CustomerMood}`
