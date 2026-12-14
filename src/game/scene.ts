// Which butterflies the Flower Garden scene draws.

import { PLOTS, PlotId } from './config';

/** Detailed butterflies in front; the rest join a smaller swarm behind. */
export const MAX_SPRITES = 30;
/** Most butterflies drawn in all, front and swarm together. */
export const MAX_SCENE = 300;

/**
 * How many butterflies the scene draws for this many released groups:
 * one per group at first, then more slowly, so a late garden keeps filling
 * (about 170 at 1,000 groups) without drawing thousands.
 */
export const sceneCount = (groups: number): number =>
  groups <= MAX_SPRITES
    ? groups
    : Math.min(
        MAX_SCENE,
        Math.round(MAX_SPRITES + 40 * Math.log(groups / MAX_SPRITES))
      );

/**
 * Splits the scene's sprite slots between species in proportion to their
 * groups. When there are more species than slots, rarer ones go first.
 */
export const allocateSprites = (
  counts: [PlotId, number][],
  max = MAX_SPRITES
): [PlotId, number][] => {
  const total = counts.reduce((n, [, c]) => n + c, 0);
  if (total <= max) return counts;
  const rarestFirst = [...counts].sort(
    ([a], [b]) => PLOTS[b].order - PLOTS[a].order
  );
  const slots = new Map<PlotId, number>();
  let left = max;
  for (const [id] of rarestFirst) {
    if (left === 0) break;
    slots.set(id, 1);
    left--;
  }
  const extra = rarestFirst
    .filter(([id]) => slots.has(id))
    .map(([id, c]) => ({ id, share: ((c - 1) / total) * left }));
  for (const e of extra) {
    const whole = Math.floor(e.share);
    slots.set(e.id, slots.get(e.id)! + whole);
    e.share -= whole;
  }
  let remaining = max - [...slots.values()].reduce((a, b) => a + b, 0);
  for (const e of extra.sort((a, b) => b.share - a.share)) {
    if (remaining <= 0) break;
    slots.set(e.id, slots.get(e.id)! + 1);
    remaining--;
  }
  return counts
    .filter(([id]) => slots.has(id))
    .map(([id]) => [id, slots.get(id)!]);
};
