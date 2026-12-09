/**
 * mulberry32: a tiny seedable PRNG. The seed lives in GameState so the reducer
 * stays pure and tests are deterministic.
 * Returns a number in [0, 1) and the next seed.
 */
export const nextRandom = (seed: number): [number, number] => {
  const next = (seed + 0x6d2b79f5) >>> 0;
  let t = next;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const value = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [value, next];
};

/** Mutable helper for code that draws several numbers in a row. */
export class Rng {
  constructor(public seed: number) {}

  next(): number {
    const [value, seed] = nextRandom(this.seed);
    this.seed = seed;
    return value;
  }
}
