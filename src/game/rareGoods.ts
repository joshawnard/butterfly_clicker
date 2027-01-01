// What the trader brings back from their travels: rare finds, and keepsakes
// that are yours for good. All of it is paid for in materials, never Nectar.
// How the visits work is in trader.ts.

import { Effect, JOB_IDS, RESOURCE_IDS, ResourceId } from './config';

const HOUR = 3_600;

export const TRADER = {
  /** The first visit comes this long after the trader knows your materials. */
  firstSec: 12 * HOUR,
  /** After that there's this long from one arrival to the next... */
  minGapSec: 48 * HOUR,
  maxGapSec: 72 * HOUR,
  /** ...or this, once they've moved in. */
  residentGapSec: 24 * HOUR,
  /** How long they stay. */
  staySec: 24 * HOUR,
  /** They never leave while you're away: there's always this long left. */
  graceSec: HOUR,
  /** With this many keepsakes, they bring two rare finds a visit. */
  regularAt: 5,
  /** A full set multiplies every keepsake's bonus by this... */
  residentBonus: 3,
  /** ...and adds this much garden income. */
  residentIncome: 0.5,
  seedTinPlants: 5,
  dustJar: 2,
};

/** A share of your store of two materials. */
export interface RarePrice {
  materials: readonly [ResourceId, ResourceId];
  share: number;
}

export const FIND_IDS = [
  'silk',
  'compass',
  'oldMap',
  'bell',
  'seedTin',
  'dustJar',
] as const;
export type FindId = (typeof FIND_IDS)[number];

export interface FindDef {
  name: string;
  description: string;
  price: RarePrice;
  /** You choose which plot it's for. */
  forPlot?: boolean;
}

export const FINDS: Record<FindId, FindDef> = {
  silk: {
    name: 'Golden silk',
    description: 'Ripens your golden chrysalis right away.',
    price: { materials: ['geodes', 'prisms'], share: 0.3 },
  },
  compass: {
    name: 'Golden compass',
    description:
      "Halves the time left on your Monarchs' flight, or on their next one.",
    price: { materials: ['clay', 'prisms'], share: 0.3 },
  },
  oldMap: {
    name: 'Old map',
    description: "Leads to a rare postcard you don't have yet.",
    price: { materials: ['clayPots', 'prisms'], share: 0.8 },
  },
  bell: {
    name: 'Fairy bell',
    description: 'Calls a fairy to bless a plot you choose.',
    price: { materials: ['wormCastings', 'richLoam'], share: 0.4 },
    forPlot: true,
  },
  seedTin: {
    name: 'Seed tin',
    description: `${TRADER.seedTinPlants} free plants in a plot you choose.`,
    price: { materials: ['wormCastings', 'richLoam'], share: 0.5 },
    forPlot: true,
  },
  dustJar: {
    name: 'Jar of gold dust',
    description: `${TRADER.dustJar} pinches of gold dust.`,
    price: { materials: ['richLoam', 'prisms'], share: 0.6 },
  },
};

export const KEEPSAKE_IDS = [
  'acornHat',
  'marble',
  'feather',
  'snailShell',
  'fossilFern',
  'brassKey',
  'teapot',
  'musicBox',
  'pearl',
  'lantern',
] as const;
export type KeepsakeId = (typeof KEEPSAKE_IDS)[number];

export interface KeepsakeDef {
  name: string;
  /** What it does, for a bonus in whole percent. */
  describe: (percent: number) => string;
  bonus: number;
  effects: (bonus: number) => Effect[];
  materials: readonly [ResourceId, ResourceId];
}

const mult = (target: Effect['target'], value: number): Effect => ({
  target,
  op: 'mult',
  value,
});

/** Keepsakes cost this share of two materials. */
const KEEPSAKE_SHARE = 0.5;

export const KEEPSAKES: Record<KeepsakeId, KeepsakeDef> = {
  acornHat: {
    name: 'Acorn cap hat',
    describe: (n) => `Gnomes eat ${n}% less`,
    bonus: 0.03,
    effects: (b) => [mult('gnomeUpkeep', -b)],
    materials: ['geodes', 'wormCastings'],
  },
  marble: {
    name: 'Glass marble',
    describe: (n) => `Clicks +${n}%`,
    bonus: 0.05,
    effects: (b) => [mult('clickPower', b)],
    materials: ['geodes', 'clay'],
  },
  feather: {
    name: 'Blue jay feather',
    describe: (n) => `Rare sightings come ${n}% sooner`,
    bonus: 0.05,
    effects: (b) => [mult('sightingDelay', -b)],
    materials: ['geodes', 'richLoam'],
  },
  snailShell: {
    name: 'Snail shell',
    describe: (n) => `Plants drink ${n}% less`,
    bonus: 0.03,
    effects: (b) => [mult('plantWaterUse', -b)],
    materials: ['wormCastings', 'clay'],
  },
  fossilFern: {
    name: 'Fossil fern',
    describe: (n) => `Plants need ${n}% less Fertilizer`,
    bonus: 0.03,
    effects: (b) => [mult('plantFertilizerCost', -b)],
    materials: ['clay', 'richLoam'],
  },
  brassKey: {
    name: 'Brass key',
    describe: (n) => `All stores hold ${n}% more`,
    bonus: 0.05,
    effects: (b) =>
      RESOURCE_IDS.filter((id) => id !== 'crystalis').map((id) =>
        mult(`cap.${id}`, b)
      ),
    materials: ['geodes', 'clayPots'],
  },
  teapot: {
    name: 'Tiny teapot',
    describe: (n) => `Gnomes work ${n}% faster`,
    bonus: 0.03,
    effects: (b) => JOB_IDS.map((id) => mult(`job.${id}`, b)),
    materials: ['clay', 'clayPots'],
  },
  musicBox: {
    name: 'Music box',
    describe: (n) => `Hatching +${n}%`,
    bonus: 0.03,
    effects: (b) => [mult('caterpillarSpawn', b), mult('hatchRate', b)],
    materials: ['wormCastings', 'prisms'],
  },
  pearl: {
    name: 'River pearl',
    describe: (n) => `Garden income +${n}%`,
    bonus: 0.03,
    effects: (b) => [mult('gardenIncome', b)],
    materials: ['prisms', 'clayPots'],
  },
  lantern: {
    name: 'Paper lantern',
    describe: (n) => `Chrysalises open ${n}% sooner`,
    bonus: 0.05,
    // Less time each, so a little more than that in speed.
    effects: (b) => [mult('emergeRate', 1 / (1 - b) - 1)],
    materials: ['richLoam', 'clayPots'],
  },
};

export const keepsakePrice = (id: KeepsakeId): RarePrice => ({
  materials: KEEPSAKES[id].materials,
  share: KEEPSAKE_SHARE,
});

/** A full set: the trader has moved in for good. */
export const isResident = (keepsakes: readonly KeepsakeId[]): boolean =>
  keepsakes.length >= KEEPSAKE_IDS.length;

/** What one keepsake gives now: three times as much with the full set. */
export const keepsakeBonus = (
  id: KeepsakeId,
  keepsakes: readonly KeepsakeId[]
): number =>
  KEEPSAKES[id].bonus * (isResident(keepsakes) ? TRADER.residentBonus : 1);

export const keepsakeText = (
  id: KeepsakeId,
  keepsakes: readonly KeepsakeId[]
): string =>
  KEEPSAKES[id].describe(Math.round(keepsakeBonus(id, keepsakes) * 100));

export const keepsakeEffects = (keepsakes: readonly KeepsakeId[]): Effect[] => [
  ...keepsakes.flatMap((id) =>
    KEEPSAKES[id].effects(keepsakeBonus(id, keepsakes))
  ),
  ...(isResident(keepsakes)
    ? [mult('gardenIncome', TRADER.residentIncome)]
    : []),
];
