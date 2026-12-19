import { createContext, useContext } from 'react'
import type { Classification, GoalRating } from '../../types/game'

/**
 * Station-specific look for the order mission. The engine keeps the same three classes and
 * four TAMAR bands; a theme only changes what the player sees (ingredients, zone art, rating art).
 * Stations without a theme fall back to the default Burger / Grill / Discard look.
 */

type UrlMap = Record<string, string>

const art: UrlMap = import.meta.glob<string>('../assets/station-flow/*/*/*.webp', {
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
  /** Short noun for the rating hero, used in the accessible description. */
  ratingSubject: string
}

const GRILL = '01_grill'

const THEMES: Partial<Record<number, StationTheme>> = {
  1: {
    stationNumber: 1,
    cardArt: ['beef_patty', 'smash_patty', 'chicken_thigh', 'grilled_onions'].map((n) => url(GRILL, `cards/${n}`)),
    zones: {
      burger: { image: url(GRILL, 'zones/serve'), action: 'Plate it', hint: 'Relevant and supports the goal.' },
      grill: { image: url(GRILL, 'zones/retry'), action: 'Back on the grill', hint: 'Relevant, but not enough on its own.' },
      trash: { image: url(GRILL, 'zones/bin'), action: 'Burnt, bin it', hint: 'Not related to this goal.' },
    },
    rating: {
      'not-achieved': { image: url(GRILL, 'rating/n'), label: 'Raw' },
      'partially-achieved': { image: url(GRILL, 'rating/p'), label: 'Rare' },
      'largely-achieved': { image: url(GRILL, 'rating/l'), label: 'Medium' },
      'fully-achieved': { image: url(GRILL, 'rating/f'), label: 'Well-done' },
    },
    ratingSubject: 'patty',
  },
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
