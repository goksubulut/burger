import { createContext, useContext } from 'react'
import type { Classification, GoalRating } from '../../types/game'

/**
 * Station-specific look for the order mission. The engine keeps the same three classes and
 * four TAMAR bands; a theme only changes what the player sees (ingredients, zone art, rating art).
 * Stations without a theme fall back to the default Burger / Grill / Discard look.
 */

type UrlMap = Record<string, string>

const art: UrlMap = import.meta.glob<string>('../assets/station-flow/**/*.webp', {
  eager: true,
  query: '?url',
  import: 'default',
})

const url = (folder: string, path: string) => art[`../assets/station-flow/${folder}/${path}.webp`]

export interface ThemedZone {
  image: string
  /** Station-specific action shown large (e.g. "Plate it"). */
  action: string
  hint: string
}

export interface ThemedRatingStage {
  image: string
  /** Station-specific name of the stage (e.g. "Medium"). */
  label: string
}

export interface StationTheme {
  stationNumber: number
  /** Ingredient art the evidence cards wear at this station, assigned by card id. */
  cardArt: string[]
  zones: Record<Classification, ThemedZone>
  rating: Record<GoalRating, ThemedRatingStage>
  /** Question shown under the rating hero before a band is chosen. */
  ratingPrompt: string
  fx: StationFxKind
  /** URL of one of the station's signature-animation parts (e.g. "flame_burst"). */
  fxArt: (name: string) => string | undefined
}

const HINTS: Record<Classification, string> = {
  burger: 'Relevant and supports the goal.',
  grill: 'Relevant, but not enough on its own.',
  trash: 'Not related to this goal.',
}

/** Signature animation played when a card lands in the station's "serve" zone. */
export type StationFxKind = 'grill' | 'prep' | 'cheese' | 'sauce' | 'bun' | 'packaging'

function theme(
  stationNumber: number,
  folder: string,
  fx: StationFxKind,
  cards: string[],
  actions: [string, string, string],
  stages: [string, string, string, string],
  ratingPrompt: string,
): StationTheme {
  const zone = (id: Classification, file: string, action: string): ThemedZone => ({
    image: url(folder, `zones/${file}`),
    action,
    hint: HINTS[id],
  })
  return {
    stationNumber,
    fx,
    cardArt: cards.map((n) => url(folder, `cards/${n}`)),
    zones: {
      burger: zone('burger', 'serve', actions[0]),
      grill: zone('grill', 'retry', actions[1]),
      trash: zone('trash', 'bin', actions[2]),
    },
    rating: {
      'not-achieved': { image: url(folder, 'rating/n'), label: stages[0] },
      'partially-achieved': { image: url(folder, 'rating/p'), label: stages[1] },
      'largely-achieved': { image: url(folder, 'rating/l'), label: stages[2] },
      'fully-achieved': { image: url(folder, 'rating/f'), label: stages[3] },
    },
    ratingPrompt,
    fxArt: (name: string) => url(folder, `fx/${name}`),
  }
}

const THEMES: Partial<Record<number, StationTheme>> = {
  1: theme(1, '01_grill', 'grill', ['beef_patty', 'smash_patty', 'chicken_thigh', 'grilled_onions'],
    ['Plate it', 'Back on the grill', 'Burnt, bin it'],
    ['Raw', 'Rare', 'Medium', 'Well-done'], 'How cooked is this goal?'),
  2: theme(2, '02_prep', 'prep', ['lettuce', 'pickles', 'tomato', 'red_onion'],
    ['Into the bowl', 'Needs washing', 'Compost'],
    ['Wilted', 'Rough chop', 'Fine chop', 'Crisp & fresh'], 'How fresh is this goal?'),
  3: theme(3, '03_cheese', 'cheese', ['cheddar', 'swiss', 'mozzarella', 'blue_cheese'],
    ['Melt on patty', 'Not melted yet', 'Spoiled'],
    ['Cold slice', 'Softening', 'Melting', 'Fully draped'], 'How melted is this goal?'),
  4: theme(4, '04_sauce', 'sauce', ['ketchup', 'mustard', 'mayo', 'bbq'],
    ['Taste-approved', 'Adjust & re-taste', 'Expired'],
    ['Off', 'Needs fixing', 'Almost there', 'Perfect balance'], 'How balanced is this goal?'),
  5: theme(5, '05_bun', 'bun', ['sesame_bun', 'brioche', 'whole_wheat', 'pretzel_bun'],
    ['Toast it', 'Another round', 'Stale'],
    ['Pale', 'Light', 'Golden', 'Perfectly toasted'], 'How toasted is this goal?'),
  6: theme(6, '06_packaging', 'packaging', ['burger_box', 'wax_paper', 'flag_pick', 'dip_cup'],
    ['Pack it', 'Re-wrap', 'Damaged'],
    ['Open box', 'Loosely wrapped', 'Boxed', 'Sealed & stickered'], 'How well packed is this goal?'),
}

export function getStationTheme(stationNumber: number): StationTheme | undefined {
  return THEMES[stationNumber]
}

export interface StationThemeValue {
  theme: StationTheme
  /** Ingredient art for a card, stable per card id and distinct within the order. */
  artFor: (cardId: string) => string | undefined
}

export const StationThemeContext = createContext<StationThemeValue | null>(null)

export function useStationTheme(): StationThemeValue | null {
  return useContext(StationThemeContext)
}

/** Flambé frames (small, big, biggest) for a perfect-order streak. */
export const streakArt = [1, 2, 3].map((n) => art[`../assets/station-flow/streak/flambe_0${n}.webp`])

const reveal = (path: string) => art[`../assets/station-flow/reveal/${path}.webp`]

/** Big Burger Reveal art: stackable layers in three qualities, the plate, the close-up and medals. */
export const revealArt = {
  closeup: reveal('scene/service_pass_closeup'),
  plate: reveal('scene/bun_bottom_plate'),
  layer: (key: string, quality: 'perfect' | 'off' | 'ruined') => reveal(`layers/${key}_${quality}`),
  badge: (medal: 'gold' | 'silver' | 'bronze') => reveal(`badges/quality_${medal}`),
}
