// Which butterflies the Flower Garden scene draws.

import { PLOTS, PlotId } from './config';

/** Most butterflies drawn in the scene; the list below has the real counts. */
export const MAX_SPRITES = 30;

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
