// Where boulders and garden upgrades stand among the flowers. Every garden is
// laid out differently, from its own seed, and nothing moves once it's there.

import type { JobId, PlotId, UpgradeId } from './config';
import { BOULDERS, DECOR_UPGRADES, DecorUpgrade } from './decorSprites';
import { Rng } from './rng';
import type { GameState } from './state';

export type DecorItem = {
  /** Percent across the garden. */
  left: number;
  flip: boolean;
} & (
  | { kind: 'boulder'; index: number; shape: number }
  | { kind: 'upgrade'; upgrade: DecorUpgrade }
);

/** Expansions needed for each boulder: few, so the flowers have room. */
const BOULDERS_AT = [0, 2, 5];
export const MAX_BOULDERS = BOULDERS_AT.length;
/** Only this many upgrades are out at once. */
export const MAX_PIECES = 3;
const SLOTS = MAX_BOULDERS + MAX_PIECES;
/** Percent of the garden they share: the left end is the oak's, and the
 *  right end your deity's. */
const FROM = 16;
const SPREAD = 68;

/** The upgrades out today: the dishes, your newest, and a different one of
 *  the others each day. */
const outToday = (
  upgrades: readonly UpgradeId[],
  day: number
): DecorUpgrade[] => {
  const owned = upgrades.filter((id): id is DecorUpgrade =>
    (DECOR_UPGRADES as readonly UpgradeId[]).includes(id)
  );
  const dishes = owned.filter((id) => id === 'puddlingDishes');
  const others = owned.filter((id) => id !== 'puddlingDishes').reverse();
  const [newest, ...rest] = others;
  const turn = rest.length > 0 ? day % rest.length : 0;
  return [
    ...dishes,
    ...(newest ? [newest] : []),
    ...rest.slice(turn),
    ...rest.slice(0, turn),
  ].slice(0, MAX_PIECES);
};

/**
 * Everything standing in a garden, each in a clearing of its own. Places are
 * dealt out for all of it at once, so a new boulder never moves the others.
 */
export const gardenDecor = (
  seed: number,
  expansions: number,
  upgrades: readonly UpgradeId[],
  day = 0,
  stall = false
): DecorItem[] => {
  const rng = new Rng(seed);
  const slots = Array.from({ length: SLOTS }, (_, i) => i);
  const places = Array.from({ length: SLOTS }, () => {
    const [slot] = slots.splice(Math.floor(rng.next() * slots.length), 1);
    return {
      left: FROM + ((slot + rng.next() * 0.2) * SPREAD) / SLOTS,
      flip: rng.next() < 0.5,
      shape: Math.floor(rng.next() * BOULDERS.length),
    };
  });
  const boulders = BOULDERS_AT.flatMap((at, index) =>
    expansions >= at
      ? [{ kind: 'boulder' as const, index, ...places[index] }]
      : []
  );
  // The trader's stall has the last place for itself.
  const room = MAX_PIECES - (stall ? 1 : 0);
  const pieces = outToday(upgrades, day)
    .slice(0, room)
    .map((upgrade, i) => {
      const { left, flip } = places[MAX_BOULDERS + i];
      return { kind: 'upgrade' as const, upgrade, left, flip };
    });
  return [...boulders, ...pieces];
};

/** Where the trader's stall stands once they've moved in: the same place for
 *  the whole life of a garden. */
export const stallLeft = (seed: number): number => {
  const rng = new Rng(seed);
  const slots = Array.from({ length: SLOTS }, (_, i) => i);
  for (let i = 0; i < SLOTS - 1; i++) {
    slots.splice(Math.floor(rng.next() * slots.length), 1);
    // Its place, which way it faces and its shape, as in gardenDecor.
    for (let n = 0; n < 3; n++) rng.next();
  }
  return FROM + (slots[0] * SPREAD) / SLOTS;
};

/** Pixels each flower in the front row takes up. */
export const FLOWER_PITCH = 33.25;
/** How far across an item's clearing starts, in whole flowers. */
export const clearingAt = (left: string) =>
  `round(down, ${left}, ${FLOWER_PITCH}px)`;

/**
 * A mask that leaves out two whole flowers for each item, so nothing grows
 * through it. Empty when there's nothing to clear.
 */
export const clearings = (lefts: string[]): string => {
  if (lefts.length === 0) return 'none';
  const stops = lefts.flatMap((left) => {
    const from = clearingAt(left);
    const to = `calc(${from} + ${2 * FLOWER_PITCH}px)`;
    return [
      `#000 ${from}`,
      `transparent ${from}`,
      `transparent ${to}`,
      `#000 ${to}`,
    ];
  });
  return `linear-gradient(to right, ${stops.join(', ')})`;
};

/** Where the few that fit on a phone stand. */
export const PHONE_LEFTS = ['12%', '52%'];
/** The first boulder and the first upgrade: what a phone has room for. */
export const onPhone = (items: DecorItem[]): DecorItem[] =>
  [
    items.find((d) => d.kind === 'boulder'),
    items.find((d) => d.kind === 'upgrade'),
  ].filter((d) => d !== undefined);

/** Each row back is this much smaller, and that much closer to the last. */
export const RECEDE = 0.86;
/** Rem from the first row up to row `i`: the gaps close with distance. */
export const rowRise = (i: number) => (1.15 * (1 - RECEDE ** i)) / (1 - RECEDE);

/** Seconds a butterfly basks before another may take its place. */
export const BASK_SEC = 40;
/** How often a boulder has somebody on it. */
const BASK_CHANCE = 0.75;

/** Who's resting at spot `index` during this stretch, or nobody. */
export const basker = (
  seed: number,
  index: number,
  stretch: number,
  species: readonly PlotId[]
): PlotId | null => {
  if (species.length === 0) return null;
  const rng = new Rng((seed ^ (index * 7919 + stretch * 104729)) >>> 0);
  if (rng.next() >= BASK_CHANCE) return null;
  return species[Math.floor(rng.next() * species.length)];
};

/** Gnomes needed for one more of them to come and help in the garden. */
const HELPERS_AT = [1, 15, 70];
/** The jobs that bring a gnome in among the flowers. */
const GARDEN_JOBS = [
  'gardener',
  'waterCarrier',
  'composter',
  'crystalMiner',
  'forager',
] as const satisfies readonly JobId[];
export type GardenGnome = (typeof GARDEN_JOBS)[number] | 'idle';

/** Who's tending the flowers: more as you hire, from the jobs you fill. */
export const gardenGnomes = (
  state: Pick<GameState, 'population' | 'jobs'>
): GardenGnome[] => {
  const jobs = GARDEN_JOBS.filter((job) => state.jobs[job] > 0);
  return HELPERS_AT.filter((at) => state.population >= at).map((_, i) =>
    jobs.length > 0 ? jobs[i % jobs.length] : 'idle'
  );
};
