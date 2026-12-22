// Where everything stands in the village scene. Houses gather round the green
// in the middle and each trade has its own side of it. Every building keeps
// its spot for good, so the village only ever grows.

import { BUILDINGS, BUILDING_IDS, BuildingId } from './config';
import { MAX_CLUSTERS } from './selectors';

/** The scene's size, in sprite pixels. */
export const VILLAGE = { width: 220, height: 200 };

export interface Spot {
  /** Where its feet are, from the middle of the scene. */
  x: number;
  y: number;
}

/** Half the width and height of one diamond of ground. */
const HALF_W = 11;
const HALF_H = 6.5;
/** The green in the middle, kept clear. */
const GREEN = 2.3;

const isHousing = (id: BuildingId) => BUILDINGS[id].category === 'housing';

/** The most of one kind ever drawn. */
const MOST = { housing: 18, other: 8 };

/**
 * How many of a building to draw: each of the first three, then one more
 * now and then, so late villages look crowded but not endless.
 */
export const buildingsShown = (id: BuildingId, count: number): number => {
  if (count <= 3) return Math.max(0, count);
  const [pace, most] = isHousing(id) ? [3, MOST.housing] : [1.8, MOST.other];
  return Math.min(most, 3 + Math.floor(pace * Math.log2(count / 3)));
};

/** Gnomes drawn per job, likewise. */
export const gnomesShown = (count: number): number =>
  count <= 2
    ? Math.max(0, count)
    : Math.min(6, 2 + Math.floor(1.2 * Math.log2(count / 2)));

/** The side of the green each kind builds on. */
const SIDES: Record<BuildingId, [number, number]> = {
  leafTent: [-14, -18],
  gnomeHut: [18, 10],
  toadstoolCottage: [-18, 12],
  burrowHouse: [16, -18],
  // Water to the west.
  springWell: [-70, -4],
  waterTrough: [-60, -40],
  rainBarrel: [-62, 32],
  // The garden's stores to the north.
  leafSilo: [-22, -62],
  compostBin: [22, -62],
  crystalVault: [58, -46],
  // Mushrooms to the east.
  rootCellar: [74, -12],
  mushroomBasket: [70, 20],
  // Workshops to the south.
  potteryKiln: [26, 50],
  gemWorkshop: [6, 64],
  materialShed: [-24, 64],
  pottingShed: [-50, 54],
};

const steps = (n: number) => Array.from({ length: 2 * n + 1 }, (_, i) => i - n);
const CELLS: Spot[] = steps(20)
  .flatMap((u) =>
    steps(20).map((v) => ({ x: (u - v) * HALF_W, y: (u + v) * HALF_H }))
  )
  .filter(
    ({ x, y }) =>
      Math.abs(x) <= VILLAGE.width / 2 - 12 &&
      y >= -VILLAGE.height / 2 + 22 &&
      y <= VILLAGE.height / 2 - 6
  );

const wobble = (seed: number) => {
  const v = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return (v - Math.floor(v) - 0.5) * 2;
};

/** Where mushrooms grow: a mossy glade in the woods to the south-east. */
export const GLADE = { x: 68, y: 46 };

/** The glade's spots, nearest the village first. */
const GLADE_CELLS = [...CELLS]
  .sort((a, b) => {
    const far = (c: Spot) => Math.hypot(c.x - GLADE.x, (c.y - GLADE.y) * 1.6);
    return far(a) - far(b);
  })
  .slice(0, MAX_CLUSTERS)
  .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));

export const mushroomSpot = (index: number): Spot => {
  const { x, y } = GLADE_CELLS[index];
  return {
    x: x + wobble(index + 0.2) * 4,
    y: y + wobble(index + 0.7) * 2.5,
  };
};

/** Every spot any building could take, worked out once in a fixed order. */
const plan = () => {
  const free = new Set(
    CELLS.filter(
      (c) =>
        Math.hypot(c.x / HALF_W, c.y / HALF_H) > GREEN &&
        !GLADE_CELLS.includes(c)
    )
  );
  const taken = new Map<Spot, { id: BuildingId; index: number }>();
  const spots = Object.fromEntries(
    BUILDING_IDS.map((id) => [id, [] as Spot[]])
  ) as Record<BuildingId, Spot[]>;
  for (let index = 0; index < MOST.housing; index++)
    for (const id of BUILDING_IDS) {
      if (!isHousing(id) && index >= MOST.other) continue;
      // The first go up by the green; later ones further out.
      const reach = isHousing(id) ? 1 : 0.55 + index * 0.07;
      const [sx, sy] = SIDES[id].map((v) => v * reach);
      let best: Spot | null = null;
      let nearest = Infinity;
      for (const c of free) {
        const d = Math.hypot(c.x - sx, (c.y - sy) * 1.6);
        if (d < nearest) [best, nearest] = [c, d];
      }
      if (!best) break;
      free.delete(best);
      taken.set(best, { id, index });
      // A little out of line, as if nobody measured.
      const seed = BUILDING_IDS.indexOf(id) * 40 + index;
      spots[id].push({
        x: best.x + wobble(seed) * 3,
        y: best.y + wobble(seed + 0.5) * 1.8,
      });
    }
  return { spots, taken };
};
const PLAN = plan();

export const buildingSpot = (id: BuildingId, index: number): Spot =>
  PLAN.spots[id][index];

/** Gnomes stand about the green and spread outward between the houses. */
export const gnomeSpot = (index: number): Spot => {
  const r = 4 + 9 * index ** 0.62;
  const turn = index * 2.39996;
  return { x: Math.cos(turn) * r * 1.15, y: Math.sin(turn) * r * 0.75 + 3 };
};

/** Woodland around the village: each tree goes when something's built there. */
export const treeSpots = (
  counts: Record<BuildingId, number>
): (Spot & { kind: number })[] =>
  CELLS.flatMap((cell, i) => {
    if (Math.hypot(cell.x, cell.y * 1.3) < 48 + wobble(i) * 10) return [];
    if (wobble(i + 0.3) > -0.1) return [];
    if (GLADE_CELLS.includes(cell)) return [];
    const plot = PLAN.taken.get(cell);
    if (plot && plot.index < buildingsShown(plot.id, counts[plot.id]))
      return [];
    return [
      {
        x: cell.x + wobble(i + 0.6) * 4,
        y: cell.y + wobble(i + 0.8) * 2.5,
        kind: i % 3,
      },
    ];
  });

/** How close the view is: near for a few huts, further back as they spread. */
export const villageZoom = (spots: Spot[]): number => {
  const reach = Math.max(
    0,
    ...spots.map(({ x, y }) =>
      Math.max((Math.abs(x) + 14) / 110, (Math.abs(y) + 18) / 100)
    )
  );
  return [2, 1.7, 1.45, 1.2].find((zoom) => reach * zoom <= 1) ?? 1;
};
