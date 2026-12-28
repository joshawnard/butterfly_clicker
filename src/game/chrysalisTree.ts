// The Flower Garden's chrysalis tree: its shape, where chrysalises hang on
// it, and the way a caterpillar takes to get there. All in the tree's own
// pixels; components/ChrysalisTree.tsx draws it.

import { CHRYSALIS, PLOT_IDS, PlotId } from './config';

interface Bough {
  /** Height where it leaves the trunk, and at its tip. */
  from: number;
  to: number;
  /** How far it reaches, each side. */
  reach: number;
  /** Chrysalises along each side. */
  hangs: number;
}

export interface TreeShape {
  width: number;
  height: number;
  /** Where the trunk meets the grass, and where its top is lost in leaves. */
  ground: number;
  top: number;
  /** Half the trunk's width, at its middle. */
  trunk: number;
  /** Size of a clump of leaves. */
  leaf: number;
  /** How far away caterpillars set out from. */
  run: number;
  /** Lowest first, and longest. */
  boughs: Bough[];
}

const bough = (
  from: number,
  to: number,
  reach: number,
  hangs: number
): Bough => ({ from, to, reach, hangs });

const YOUNG: TreeShape = {
  width: 130,
  height: 62,
  ground: 58,
  top: 12,
  trunk: 3,
  leaf: 5,
  run: 40,
  boughs: [bough(41, 32, 48, 6)],
};

const GROWING: TreeShape = {
  width: 184,
  height: 82,
  ground: 78,
  top: 12,
  trunk: 4,
  leaf: 5,
  run: 56,
  boughs: [bough(58, 47, 76, 9), bough(37, 28, 54, 7)],
};

const GRAND: TreeShape = {
  width: 250,
  height: 100,
  ground: 96,
  top: 14,
  trunk: 6,
  leaf: 6,
  run: 80,
  boughs: [bough(74, 63, 114, 13), bough(54, 43, 90, 10), bough(34, 25, 62, 7)],
};

/** The grand tree with its boughs drawn in, for phones. */
const GRAND_NARROW: TreeShape = {
  ...GRAND,
  width: 196,
  trunk: 5,
  run: 60,
  boughs: [bough(74, 63, 86, 12), bough(54, 43, 73, 10), bough(34, 25, 58, 8)],
};

export const TREE_SHAPES = [YOUNG, GROWING, GRAND, GRAND_NARROW];

/** The tree puts out new boughs as plots open, so every plot has its spots. */
export const treeStage = (plots: number): 1 | 2 | 3 =>
  plots <= 4 ? 1 : plots <= 10 ? 2 : 3;

export const treeShape = (plots: number, narrow: boolean): TreeShape => {
  const stage = treeStage(plots);
  if (stage === 3) return narrow ? GRAND_NARROW : GRAND;
  return stage === 2 ? GROWING : YOUNG;
};

/** The right-hand boughs leave the trunk this much higher than the left. */
const STAGGER = 4;

/**
 * How high a bough is, `u` of the way along it. It climbs steeply out of the
 * trunk, levels off, and wanders a little, as an oak's do.
 */
export const boughY = (tree: TreeShape, b: number, side: -1 | 1, u: number) => {
  const { from, to } = tree.boughs[b];
  const climb = 1 - (1 - u) ** 2.6;
  const bend = Math.sin(u * 7.5 + b * 1.9 + side) * 1.5 * Math.min(1, u * 4);
  return from + (to - from) * climb + bend - (side > 0 ? STAGGER : 0);
};

export const middle = (tree: TreeShape) => Math.round(tree.width / 2);

export interface Spot {
  bough: number;
  side: -1 | 1;
  x: number;
  /** Where the silk is fastened. */
  y: number;
}

const spotCache = new Map<TreeShape, Spot[]>();

/** Every place to hang, lowest boughs first, side by side. */
export const treeSpots = (tree: TreeShape): Spot[] => {
  let spots = spotCache.get(tree);
  if (!spots) {
    spots = tree.boughs.flatMap(({ reach, hangs }, b) =>
      ([-1, 1] as const).flatMap((side) =>
        Array.from({ length: hangs }, (_, n) => {
          const first = tree.trunk + 6;
          const along = first + (n * (reach - first - 1)) / (hangs - 1);
          const u = along / reach;
          return {
            bough: b,
            side,
            x: middle(tree) + side * along,
            y: boughY(tree, b, side, u) + 1 + (1 - u) * 1.5,
          };
        })
      )
    );
    spotCache.set(tree, spots);
  }
  return spots;
};

const placeCache = new Map<TreeShape, Map<PlotId, Spot[]>>();

/** Each plot's own places on the tree, kept together. */
export const plotPlaces = (tree: TreeShape): ReadonlyMap<PlotId, Spot[]> => {
  let places = placeCache.get(tree);
  if (!places) {
    const spots = treeSpots(tree);
    const each = CHRYSALIS.maxReady;
    places = new Map(
      PLOT_IDS.map((id, i) => [id, spots.slice(i * each, (i + 1) * each)])
    );
    placeCache.set(tree, places);
  }
  return places;
};

/** How far through its 45 seconds a caterpillar reaches each stage. */
export const STAGE = {
  /** On the bough, and hanging head down. */
  hang: 0.36,
  /** Shedding its skin. */
  pupate: 0.44,
  chrysalis: 0.5,
  /** Its wings start to show through. */
  ripen: 0.8,
};

export interface Step {
  x: number;
  y: number;
  rotate: number;
  /** 1 faces right, -1 left. */
  face: 1 | -1;
}

/**
 * Where a caterpillar is on its way to a spot, `q` from 0 to 1: across the
 * grass, up the trunk, then out along the bough.
 */
export const crawl = (
  tree: TreeShape,
  spot: Spot,
  q: number,
  seed: number
): Step => {
  const from = seed % 2 ? 1 : -1;
  const across = tree.run + (seed % 20);
  const fork = boughY(tree, spot.bough, spot.side, 0);
  const up = tree.ground - fork;
  const out = Math.abs(spot.x - middle(tree));
  const inch = Math.abs(Math.sin(q * 60));
  let gone = Math.min(1, Math.max(0, q)) * (across + up + out);
  if (gone < across)
    return {
      x: middle(tree) + from * (across - gone),
      y: tree.ground - inch,
      rotate: 0,
      face: from === 1 ? -1 : 1,
    };
  gone -= across;
  if (gone < up)
    return {
      x: middle(tree) + (seed % (tree.trunk * 2 - 1)) - tree.trunk + 1,
      y: tree.ground - gone - inch,
      rotate: -Math.PI / 2,
      face: 1,
    };
  gone -= up;
  return {
    x: middle(tree) + spot.side * gone,
    y:
      boughY(
        tree,
        spot.bough,
        spot.side,
        gone / tree.boughs[spot.bough].reach
      ) -
      4 -
      inch / 2,
    rotate: 0,
    face: spot.side,
  };
};
