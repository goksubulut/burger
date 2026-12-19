import { useMemo, type ReactNode } from 'react'
import type { EvidenceCardData } from '../../types/game'
import { StationThemeContext, type StationTheme, type StationThemeValue } from './stationTheme'

export function StationThemeProvider({
  theme,
  evidence,
  children,
}: {
  theme?: StationTheme
  evidence: readonly EvidenceCardData[]
  children: ReactNode
}) {
  const value = useMemo<StationThemeValue | null>(() => {
    if (!theme) return null
    // Sorted ids so the ingredient does not depend on tray order (and so never hints at the answer).
    const ids = evidence.map((e) => e.id).sort()
    const byId = new Map(ids.map((id, i) => [id, theme.cardArt[i % theme.cardArt.length]]))
    return { theme, artFor: (id) => byId.get(id) }
  }, [theme, evidence])
  return <StationThemeContext.Provider value={value}>{children}</StationThemeContext.Provider>
}
