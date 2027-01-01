// The Flower Garden's chrysalis tree: an oak at the left of the garden, whose
// one long bough reaches over it. Here are its shape, where chrysalises hang,
// and the way a caterpillar takes to get there, all in the tree's own pixels.
// components/ChrysalisTree.tsx draws it.

import { CHRYSALIS, PLOT_IDS, PlotId } from './config';

export type TreeStage = 1 | 2 | 3;

/** A thin branch that runs along under the bough. */
export interface Twig {
  /** Where it leaves the bough, or the trunk, and where it ends. */
  from: number;
  to: number;
  /** How far under the bough it runs. */
  drop: number;
  /** Grows from the trunk itself, rather than the bough. */
  low: boolean;
  hangs: number;
}

export interface TreeShape {
  stage: TreeStage;
  width: number;
  height: number;
  /** Where the trunk meets the grass. */
  ground: number;
  /** The middle of the trunk, and half its width. */
  trunk: number;
  half: number;
  /** Where the bough ends; past the picture's edge once it's grown. */
  reach: number;
  /** Branches under the bough, for chrysalises it hasn't room for. */
  twigs: Twig[];
  /** How many chrysalises there's room for. */
  hangs: number;
  /** The hollow in the trunk where a squirrel lives. */
  hollow: { x: number; y: number; rx: number; ry: number };
}

/** Narrower than this, the trunk stands at the very edge, as on phones. */
const NARROW = 280;
const CLOSE_TRUNK = 11;
const TRUNK = 50;

const STAGES: Record<
  TreeStage,
  { half: number; reach: number; plots: number }
> = {
  1: { half: 7, reach: 0.56, plots: 4 },
  2: { half: 9, reach: 0.8, plots: 10 },
  3: { half: 11, reach: 1.1, plots: PLOT_IDS.length },
};

/** The bough grows longer as plots open, so every plot has its places. */
export const treeStage = (plots: number): TreeStage =>
  plots <= STAGES[1].plots ? 1 : plots <= STAGES[2].plots ? 2 : 3;

/** A tree to fit a garden of this size. */
export const treeShape = (
  plots: number,
  width: number,
  height: number
): TreeShape => {
  const stage = treeStage(plots);
  const narrow = width < NARROW;
  const { half: full, reach, plots: room } = STAGES[stage];
  const half = narrow ? Math.round(full * 0.8) : full;
  const trunk = narrow ? CLOSE_TRUNK : TRUNK;
  // Room below for its roots, and their shade on the grass in front.
  const ground = height - 7;
  const fork = FORK_Y;
  const tree: TreeShape = {
    stage,
    width,
    height,
    ground,
    trunk,
    half,
    reach: Math.round(width * (narrow ? Math.max(0.9, reach) : reach)),
    twigs: [],
    hangs: room * CHRYSALIS.maxReady,
    hollow: {
      x: trunk + Math.round(half * 0.15),
      y: Math.round(fork + (ground - fork) * 0.5),
      rx: Math.max(3, Math.round(half * 0.42)),
      ry: Math.max(4, Math.round(half * 0.52)),
    },
  };
  tree.twigs = twigsFor(tree, narrow);
  return tree;
};

/** Where the bough leaves the trunk, and how high it runs after that. */
const FORK_Y = 46;
const BOUGH_Y = 18;

/** How high the middle of the bough is at `x`: it climbs out of the trunk,
 *  levels off, and wanders a little, as an oak's do. */
export const boughY = (tree: TreeShape, x: number): number => {
  const out = Math.max(0, x - tree.trunk);
  return (
    BOUGH_Y +
    (FORK_Y - BOUGH_Y) * Math.exp(-out / 24) +
    (Math.sin(out / 57) * 2.4 + Math.sin(out / 22) * 1.1) *
      Math.min(1, out / 40)
  );
};

export const boughThick = (tree: TreeShape, x: number): number => {
  const u = Math.max(0, x - tree.trunk) / (tree.reach - tree.trunk);
  const size = tree.half / 11;
  return size * (3 + 6 * (1 - Math.min(1, u)) + 8 * Math.exp(-u * 14));
};

/** The trunk leans a little on its way up. */
export const trunkX = (tree: TreeShape, y: number): number =>
  tree.trunk + Math.sin(y * 0.035 + 1) * tree.half * 0.22;

/** Bare lengths of the bough, where birds like to land. */
export const perches = (tree: TreeShape): { x: number; y: number }[] => {
  const from = tree.trunk + tree.half + 14;
  const to = Math.min(tree.reach, tree.width) - 14;
  return (tree.stage === 1 ? [0.35, 0.8] : [0.15, 0.37, 0.59, 0.8]).map((u) => {
    const x = Math.round(from + (to - from) * u);
    return { x, y: boughY(tree, x) - boughThick(tree, x) / 2 };
  });
};

export interface Spot {
  x: number;
  /** The underside of the wood, where its pad of silk is. */
  y: number;
  /** Which twig it hangs from, or null for the bough itself. */
  twig: Twig | null;
  /** Which way its butterfly leaves. */
  side: -1 | 1;
}

/** Room a chrysalis needs beside the next, and between one branch and the
 *  one below it. */
const APART = 9.5;
const CLOSE_APART = 7.6;
const TIER = 14;
/** How far a twig takes to come down from the bough. */
const BEND = 24;
/** The most that share one twig. */
const TWIG_HANGS = 6;

const firstPlace = (tree: TreeShape) => tree.trunk + tree.half + 13;
const lastPlace = (tree: TreeShape) => Math.min(tree.reach, tree.width) - 8;
/** Half the width kept clear for the golden chrysalis, on its own branch. */
const goldenRoom = (tree: TreeShape) => (tree.width < NARROW ? 9 : 11);
const roomOn = (tree: TreeShape, apart: number) =>
  Math.floor(
    (lastPlace(tree) - firstPlace(tree) - goldenRoom(tree) * 2) / apart
  ) + 1;

/** Branches for whatever the bough hasn't room for: twigs spread along it, or
 *  low limbs from the trunk where there's no width to spare. */
const twigsFor = (tree: TreeShape, narrow: boolean): Twig[] => {
  const room = roomOn(tree, narrow ? CLOSE_APART : APART);
  const over = Math.max(0, tree.hangs - room);
  const count = Math.ceil(over / TWIG_HANGS);
  const span = lastPlace(tree) - firstPlace(tree);
  if (narrow || count * (BEND + 8 + TWIG_HANGS * APART) > span)
    return Array.from({ length: Math.ceil(over / room) }, (_, i) => ({
      from: tree.trunk,
      to: lastPlace(tree) + 4,
      drop: (i + 1) * TIER,
      low: true,
      hangs: Math.min(room, over - i * room),
    }));
  return Array.from({ length: count }, (_, i) => {
    const hangs = Math.floor((over + i) / count);
    const from = firstPlace(tree) + ((i + 0.12) * span) / count;
    return {
      from,
      to: from + BEND + hangs * APART,
      drop: TIER,
      low: false,
      hangs,
    };
  });
};

/** The middle of a twig at `x`: down from the bough, then along under it. */
export const twigY = (tree: TreeShape, twig: Twig, x: number): number => {
  const under = boughY(tree, x) + boughThick(tree, x) / 2 + twig.drop;
  if (twig.low) return under;
  const u = Math.min(1, Math.max(0, (x - twig.from) / BEND));
  return boughY(tree, x) + (under - boughY(tree, x)) * u * u * (3 - 2 * u);
};
export const twigThick = (twig: Twig, x: number): number =>
  3.4 - 1.8 * Math.min(1, Math.max(0, (x - twig.from) / (twig.to - twig.from)));

/**
 * Where the golden chrysalis hangs: from the bough, in a gap past the end of a
 * twig, or under the lowest limb, so there's nothing below it.
 */
export const goldenSpot = (tree: TreeShape): Spot => {
  const first = firstPlace(tree);
  const last = lastPlace(tree);
  const { twigs } = tree;
  const low = twigs.filter((t) => t.low).at(-1) ?? null;
  const beside = low ? undefined : twigs[Math.ceil(twigs.length / 2) - 1];
  const wanted = beside
    ? beside.to + goldenRoom(tree)
    : first + (last - first) * 0.45;
  const x = Math.min(wanted, last - goldenRoom(tree));
  const y = low
    ? twigY(tree, low, x) + twigThick(low, x) / 2
    : boughY(tree, x) + boughThick(tree, x) / 2;
  return { x, y, twig: low, side: 1 };
};

const spotCache = new WeakMap<TreeShape, Spot[]>();

/** Every place to hang: along the bough from the trunk outwards, then along
 *  each twig. */
export const treeSpots = (tree: TreeShape): Spot[] => {
  let spots = spotCache.get(tree);
  if (!spots) {
    const golden = goldenSpot(tree);
    const row = (n: number, from: number, to: number, twig: Twig | null) => {
      // Its branch-mates leave a gap around the golden chrysalis.
      const gap = twig === golden.twig ? goldenRoom(tree) * 2 : 0;
      return Array.from({ length: n }, (_, i): Spot => {
        let x = from + (i * (to - from - gap)) / Math.max(1, n - 1);
        if (gap && x > golden.x - gap / 2) x += gap;
        const y = twig
          ? twigY(tree, twig, x) + twigThick(twig, x) / 2
          : boughY(tree, x) + boughThick(tree, x) / 2;
        return { x, y, twig, side: i % 2 ? 1 : -1 };
      });
    };
    const onTwigs = tree.twigs.reduce((n, t) => n + t.hangs, 0);
    const first = firstPlace(tree);
    const last = lastPlace(tree);
    spots = [
      ...row(tree.hangs - onTwigs, first, last, null),
      ...tree.twigs.flatMap((t) =>
        t.low
          ? row(t.hangs, first, last, t)
          : row(t.hangs, t.from + BEND, t.to - 4, t)
      ),
    ];
    spotCache.set(tree, spots);
  }
  return spots;
};

/** Each plot's own places on the tree, kept together. */
export const plotPlaces = (tree: TreeShape): ReadonlyMap<PlotId, Spot[]> => {
  const spots = treeSpots(tree);
  const each = CHRYSALIS.maxReady;
  return new Map(
    PLOT_IDS.map((id, i) => [id, spots.slice(i * each, (i + 1) * each)])
  );
};

/** How far through its 45 seconds a caterpillar reaches each stage. */
export const STAGE = {
  /** On the bough, and letting itself down on silk. */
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
 * grass, up the trunk beside the hollow, then out along the bough and its
 * twig.
 */
export const crawl = (
  tree: TreeShape,
  spot: Spot,
  q: number,
  seed: number
): Step => {
  // From either side, if there's grass on both.
  const from = seed % 2 && tree.trunk > 30 ? -1 : 1;
  const across = 34 + (seed % 14);
  const lane = -tree.half * 0.65 + (seed % 3);
  const { twig } = spot;
  /** The top of whatever it walks along. */
  const top = (x: number) =>
    twig && x > twig.from
      ? twigY(tree, twig, x) - twigThick(twig, x) / 2
      : boughY(tree, x) - boughThick(tree, x) / 2;
  const fork = top(tree.trunk + (twig?.low ? 1 : 0));
  const up = tree.ground - fork;
  const start = trunkX(tree, fork) + lane;
  const inch = Math.abs(Math.sin(q * 60));
  let gone = Math.min(1, Math.max(0, q)) * (across + up + spot.x - start);
  if (gone < across)
    return {
      x: trunkX(tree, tree.ground) + lane + from * (across - gone),
      y: tree.ground - inch,
      rotate: 0,
      face: from === 1 ? -1 : 1,
    };
  gone -= across;
  if (gone < up) {
    const y = tree.ground - gone;
    return {
      x: trunkX(tree, y) + lane,
      y: y - inch,
      rotate: -Math.PI / 2,
      face: 1,
    };
  }
  const x = start + gone - up;
  return {
    x,
    y: top(x) - 2 - inch / 2,
    rotate: 0,
    face: 1,
  };
};
