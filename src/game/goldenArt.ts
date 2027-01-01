// Golden versions of the game's own sprites: each pixel keeps its light and
// dark, and trades its colour for gold.

import { chrysalisSprites } from './chrysalisSprites';
import { pictureOf } from './pixelArt';
import type { Picture } from './shading';
import { SpriteId, WingFrame, butterflyPicture } from './sprites';

type Rgb = readonly [number, number, number];

const GOLD: readonly Rgb[] = [
  [112, 54, 26],
  [176, 100, 26],
  [226, 158, 36],
  [252, 206, 78],
  [255, 246, 190],
];
/** Fresh from the caterpillar, still mostly green. */
const GREEN: readonly Rgb[] = [
  [70, 84, 40],
  [122, 140, 54],
  [176, 184, 76],
  [222, 214, 120],
  [250, 246, 196],
];

/** Recolours a picture along a ramp, dark to light. `keep` leaves that much
 *  of each pixel's own colour. */
const along = (
  { width, height, data }: Picture,
  ramp: readonly Rgb[],
  keep = 0
): Picture => {
  const out = new Uint8ClampedArray(data);
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    // Blues look paler than they are, and would wash out.
    const blue = b > r + 20;
    const light = ((r * 0.3 + g * 0.59 + b * 0.11) / 255) * (blue ? 0.86 : 1);
    const at = Math.min(ramp.length - 1.01, light ** 0.62 * 4.5);
    const [low, high] = [ramp[Math.floor(at)], ramp[Math.floor(at) + 1]];
    const own = blue ? 0 : keep;
    for (let c = 0; c < 3; c++) {
      const gold = low[c] + (high[c] - low[c]) * (at % 1);
      out[i + c] = gold * (1 - own) + data[i + c] * own;
    }
  }
  return { width, height, data: out };
};

const butterflies = new Map<string, Picture>();

export const goldenButterfly = (id: SpriteId, frame: WingFrame): Picture => {
  const key = `${id}:${frame}`;
  let picture = butterflies.get(key);
  if (!picture) {
    picture = along(butterflyPicture(id, frame), GOLD, 0.15);
    butterflies.set(key, picture);
  }
  return picture;
};

export type Ripeness = 'green' | 'turning' | 'ripe';
export const ripenessOf = (share: number): Ripeness =>
  share >= 1 ? 'ripe' : share >= 0.5 ? 'turning' : 'green';

const chrysalises = new Map<Ripeness, Picture>();

export const goldenChrysalis = (stage: Ripeness): Picture => {
  let picture = chrysalises.get(stage);
  if (!picture) {
    const base = pictureOf(chrysalisSprites('milkweed')[1]);
    picture =
      stage === 'green'
        ? along(base, GREEN, 0.1)
        : stage === 'turning'
          ? along(along(base, GREEN), GOLD, 0.35)
          : along(base, GOLD);
    chrysalises.set(stage, picture);
  }
  return picture;
};
