/**
 * 2.5D kitchen artwork (Göksu's layout pack, converted to WebP).
 * Coordinates in layout.ts use the pack's 1920 × 1200 canvas.
 */

type UrlMap = Record<string, string>

const byName = (modules: UrlMap): UrlMap =>
  Object.fromEntries(
    Object.entries(modules).map(([path, url]) => [path.split('/').pop()!.replace('.webp', ''), url]),
  )

const stations = byName(
  import.meta.glob<string>('./art/stations/*.webp', { eager: true, query: '?url', import: 'default' }),
)
const customers = byName(
  import.meta.glob<string>('./art/customers/*.webp', { eager: true, query: '?url', import: 'default' }),
)
const chef = byName(
  import.meta.glob<string>('./art/chef/*.webp', { eager: true, query: '?url', import: 'default' }),
)
const environment = byName(
  import.meta.glob<string>('./art/environment/*.webp', { eager: true, query: '?url', import: 'default' }),
)

export type StationArtState = 'locked' | 'active' | 'completed'
export type ChefDirection = 'down' | 'up' | 'left' | 'right'
export type ChefFrame = 'idle' | 'walk_01' | 'walk_02'

const STATION_PREFIX = {
  1: '01_grill',
  2: '02_prep_board',
  3: '03_cheese',
  4: '04_sauce_qc',
  5: '05_bun_toaster',
  6: '06_assembly_packaging',
} as const

export type CustomerPose = 'waiting' | 'happy' | 'skeptical' | 'convinced' | 'tasting' | 'unimpressed'

/** The kitchen customer who walks up to a station (three customers rotate over six stations). */
export function stationCustomer(stationNumber: number): (typeof CUSTOMER_IDS)[number] {
  return CUSTOMER_IDS[(stationNumber - 1) % CUSTOMER_IDS.length]
}

export const CUSTOMER_IDS = ['01_blonde', '02_green_sweater', '03_curly'] as const

export const kitchenArt = {
  background: environment.kitchen_floor_wall,
  servicePass: environment.service_pass,
  island: environment.central_island,
  station: (n: keyof typeof STATION_PREFIX, state: StationArtState) => stations[`${STATION_PREFIX[n]}_${state}`],
  customer: (id: (typeof CUSTOMER_IDS)[number], mood: CustomerPose) => customers[`${id}_${mood}`],
  chef: (dir: ChefDirection, frame: ChefFrame) => chef[`${dir}_${frame}`],
  /** Every chef frame, so the walk cycle can be preloaded. */
  allChefFrames: Object.values(chef),
}
