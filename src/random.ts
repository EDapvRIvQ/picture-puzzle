export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleIds(ids: number[], rng: () => number): number[] {
  const next = [...ids];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1));
    const current = next[index];
    const other = next[swapIndex];
    if (current === undefined || other === undefined) {
      continue;
    }
    next[index] = other;
    next[swapIndex] = current;
  }
  return next;
}

export function newSeed(): number {
  return Math.floor(Math.random() * 0x7fffffff);
}
