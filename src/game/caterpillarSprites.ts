// Original pixel-art caterpillars for the plots, one per instar size.
//
// Same palette format as plantSprites.ts, but wide and low rather than
// square: `.` is transparent, other characters are palette keys. Heads face
// right; the bottom row is legs.

import type { PlantSpriteDef } from './plantSprites';

export const CATERPILLAR_PALETTE = {
  g: '#7cb342', // body
  d: '#4e7d2a', // segment shadow
  y: '#f2d14b', // spots
  k: '#2b2b2b', // head
  l: '#3d5f22', // legs
} as const;

/** Instars, smallest first: an early, a middle and a late caterpillar. */
export const CATERPILLAR_SPRITES: readonly PlantSpriteDef[] = [
  {
    name: 'Early caterpillar',
    palette: CATERPILLAR_PALETTE,
    rows: ['.ggggk.', 'gdgdgkk', '.l.l.l.'],
  },
  {
    name: 'Middle caterpillar',
    palette: CATERPILLAR_PALETTE,
    rows: ['..gggggggk.', '.gygdgygdkk', 'ggggggggggk', '.l.l.l.l.l.'],
  },
  {
    name: 'Late caterpillar',
    palette: CATERPILLAR_PALETTE,
    rows: [
      '...ggggggggggk.',
      '.ggygdggygdggkk',
      'gggggggggggggkk',
      'gdgygdgygdgygdk',
      '.l.l.l.l.l.l.l.',
    ],
  },
];

/** Most caterpillars drawn on a plot; the line under them has the count. */
export const MAX_SHOWN = 8;

/**
 * How many to draw: one per plant up to MAX_SHOWN, filled in proportion to
 * how full the plot is, and at least one while any are growing.
 */
export const caterpillarsShown = (
  caterpillars: number,
  cap: number,
  plants: number
): number => {
  if (caterpillars < 1 || cap <= 0) return 0;
  const slots = Math.min(MAX_SHOWN, plants);
  return Math.max(1, Math.round(slots * Math.min(1, caterpillars / cap)));
};
