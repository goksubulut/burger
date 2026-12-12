function hashSeed(seed: number | string): number {
  if (typeof seed === 'number') {
    return Number.isFinite(seed) ? Math.trunc(seed) >>> 0 : 0
  }
  // FNV-1a 32-bit hash for deterministic string seeds
  let hash = 0x811c9dc5
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

/** Deterministic Mulberry32 PRNG returning floats in [0, 1). */
export function createRng(seed: number | string): () => number {
  let state = hashSeed(seed)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Pure Fisher-Yates shuffle returning a new array without mutating `items`. */
export function shuffleArray<T>(items: readonly T[], rng: () => number): T[] {
  const result = items.slice()
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = result[i]
    result[i] = result[j]
    result[j] = tmp
  }
  return result
}
