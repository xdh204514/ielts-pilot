// Deterministic Seeded PRNG & Option Shuffler (V7 B1/B2)
// Uses FNV-1a string hashing + Mulberry32 PRNG so:
//   - Same `questionId + attemptId` seed produces a stable option order across re-renders;
//   - Different `attemptId` produces a fresh permutation on retry.

export function hashSeed(seed: string | number): number {
  const str = String(seed);
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function createSeededRng(seed: string | number): () => number {
  let state = hashSeed(seed) || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleArray<T>(items: readonly T[], seed: string | number): { items: T[]; map: number[] } {
  const n = items.length;
  const indices = Array.from({ length: n }, (_, i) => i);
  const rng = createSeededRng(seed);

  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }

  return {
    items: indices.map((oldIdx) => items[oldIdx]),
    map: indices, // map[newIdx] = oldIdx
  };
}

export interface ShuffledOptionsResult {
  options: string[];
  correctIndex: number;
  /** map[newIndex] === originalIndex */
  map: number[];
}

export function shuffleOptions(
  options: readonly string[],
  correctIndex: number,
  seed: string | number
): ShuffledOptionsResult {
  if (options.length <= 1) {
    return {
      options: [...options],
      correctIndex,
      map: options.map((_, i) => i),
    };
  }
  const { items, map } = shuffleArray(options, seed);
  const newCorrectIndex = map.indexOf(correctIndex);
  return {
    options: items,
    correctIndex: newCorrectIndex >= 0 ? newCorrectIndex : 0,
    map,
  };
}
