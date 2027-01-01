// All game data and tuning numbers live here. Adding a resource, plot,
// building, job, upgrade, event or achievement should only need a new entry.

import { DEITIES, DEITY_IDS, DeityId } from './deities';
import { MUSHROOMS, MUSHROOM_IDS, MushroomId } from './mushrooms';
import { BANDS, BandId, SPECIES, SpeciesId } from './species';

// ---------------------------------------------------------------- resources

export const RESOURCE_IDS = [
  'crystalis',
  'fertilizer',
  'water',
  'mushrooms',
  // raw by-products (Phase 4)
  'geodes',
  'wormCastings',
  'clay',
  // refined goods (Phase 4)
  'prisms',
  'richLoam',
  'clayPots',
] as const;
export type ResourceId = (typeof RESOURCE_IDS)[number];
export type BaseResourceId = 'crystalis' | 'fertilizer' | 'water' | 'mushrooms';
/** Base resources gathered by hand besides Nectar. */
export type GatherResourceId = Exclude<BaseResourceId, 'crystalis'>;
export const BASE_RESOURCE_IDS: BaseResourceId[] = [
  'crystalis',
  'fertilizer',
  'water',
  'mushrooms',
];

export type Cost = Partial<Record<ResourceId, number>>;

export interface ResourceDef {
  id: ResourceId;
  label: string;
  icon: string;
  kind: 'base' | 'raw' | 'refined';
  /** Infinity for Nectar, which is never capped (like cookies). */
  baseCap: number;
  /** Refined goods stay hidden until their workshop's craft is owned. */
  discoveredBy?: UpgradeId;
}

export const CURRENCY_NAME = 'Nectar';

export const RESOURCES: Record<ResourceId, ResourceDef> = {
  crystalis: {
    id: 'crystalis',
    label: CURRENCY_NAME,
    icon: '🍯',
    kind: 'base',
    baseCap: Infinity,
  },
  fertilizer: {
    id: 'fertilizer',
    label: 'Fertilizer',
    icon: '🍂',
    kind: 'base',
    baseCap: 500,
  },
  water: {
    id: 'water',
    label: 'Water',
    icon: '💧',
    kind: 'base',
    baseCap: 500,
  },
  mushrooms: {
    id: 'mushrooms',
    label: 'Mushrooms',
    icon: '🍄',
    kind: 'base',
    baseCap: 200,
  },
  geodes: {
    id: 'geodes',
    label: 'Resin',
    icon: '🌲',
    kind: 'raw',
    baseCap: 200,
  },
  wormCastings: {
    id: 'wormCastings',
    label: 'Worm Castings',
    icon: '🪱',
    kind: 'raw',
    baseCap: 200,
  },
  clay: {
    id: 'clay',
    label: 'Clay',
    icon: '🟤',
    kind: 'raw',
    baseCap: 200,
  },
  prisms: {
    id: 'prisms',
    label: 'Amber',
    icon: '🔶',
    kind: 'refined',
    baseCap: 100,
    discoveredBy: 'gemCutting',
  },
  richLoam: {
    id: 'richLoam',
    label: 'Rich Loam',
    icon: '🟫',
    kind: 'refined',
    baseCap: 100,
    discoveredBy: 'soilMixing',
  },
  clayPots: {
    id: 'clayPots',
    label: 'Terra Cotta Pots',
    icon: '🏺',
    kind: 'refined',
    baseCap: 100,
    discoveredBy: 'pottery',
  },
};

export const STARTING_RESOURCES: Record<ResourceId, number> = {
  crystalis: 0,
  fertilizer: 0,
  water: 10,
  mushrooms: 10,
  geodes: 0,
  wormCastings: 0,
  clay: 0,
  prisms: 0,
  richLoam: 0,
  clayPots: 0,
};

// -------------------------------------------------------------------- plots

export const PLOT_IDS: readonly SpeciesId[] = SPECIES.map((s) => s.id);
export type PlotId = SpeciesId;

export interface PlotDef {
  id: PlotId;
  order: number;
  butterfly: string;
  hostPlant: string;
  band: BandId;
  /** Spawn and hatch speed relative to a common species (1). */
  rarity: number;
  /** Nectar to unlock, plus refined goods for rarer species' habitat. */
  /** Its plain price, which seeds and upgrades are priced from. */
  unlockCost: number;
  habitatCost: Cost;
  /** Nectar for the first seed; each seed or plant after costs ×COST_GROWTH. */
  seedCost: number;
  /** Fertilizer for the first plant; each later plant costs ×PLANT_GROWTH. */
  plantFertilizerBase: number;
  /** Water to settle the first plant in; each one after costs ×PLANT_GROWTH. */
  plantWaterBase: number;
  /** Multiplies GROWTH.plantWaterUse for this species' plants. */
  waterMult: number;
  /** Butterflies for the first release; release k costs base × RELEASE_GROWTH^k. */
  releaseBase: number;
  /** Nectar per second for each butterfly group in the garden. */
  incomePerKaleidoscope: number;
}

/**
 * Like Cookie Clicker's buildings, each tier costs and earns more than the
 * last, and the price gap keeps widening (×accel per tier) so later species
 * take days, not minutes.
 */
export const TIER_CURVE = {
  unlockBase: 50,
  unlockGrowth: 5.52,
  unlockAccel: 0.9875,
  incomeBase: 1,
  incomeGrowth: 1.9,
  incomeAccel: 1,
  /** A seed's price as a share of its species' unlock price... */
  seedShare: 1 / 5,
  /** ...easing down from seedEaseFrom to this for the last species. */
  lateSeedShare: 0.15,
  seedEaseFrom: 12,
  fertilizerBase: 15,
  fertilizerGrowth: 1.5,
  releaseBase: 10,
  releaseGrowth: 1.25,
  /** Each species' plants drink ×waterGrowth what the previous one's do. */
  waterGrowth: 1.15,
  /**
   * Water to settle a new plant in, as a share of its fertilizer price.
   * Planting costs water as well as fertilizer, so water is a real cost.
   */
  waterInShare: 0.4,
  /** Refined goods for the first species that needs habitat. */
  habitatBase: 20,
  habitatGrowth: 1.55,
  /** Refined goods for a species' 4th–6th upgrades, ×STEP_GOODS each. */
  speciesGoodsBase: 10,
  speciesGoodsGrowth: 1.25,
};

/**
 * Each extra plant in a plot needs this much more fertilizer and water.
 * Gentle enough that a grown village can keep adding plants to old plots.
 */
export const PLANT_GROWTH = 1.15;

/**
 * Every released group, of any species, adds this share to garden income,
 * so even the commonest butterflies keep nudging the total up.
 */
export const POLLINATOR_BONUS = 0.002;

/**
 * The Flower Garden has room for so many butterfly groups. Groups past the
 * room still earn, but only at crowdedShare: expand the garden to keep up.
 */
export const GARDEN = { baseRoom: 25, crowdedShare: 0.5, lateGrowth: 50 };

/**
 * Garden expansions, in order. Each doubles the room and is always on offer,
 * however far you've got. `priceAt` anchors its price to a species: a
 * quarter of that species' Nectar price, or `share` of it. The last ones
 * are for gardens past the final species, so they cost more than it does;
 * past the last they carry on, each GARDEN.lateGrowth dearer.
 */
export const GARDEN_EXPANSIONS = [
  { label: 'Meadow Corner', priceAt: 2, share: 0.25 },
  { label: 'Hedgerow', priceAt: 4, share: 0.25 },
  { label: 'Wildflower Field', priceAt: 6, share: 0.25 },
  { label: 'Prairie Strip', priceAt: 8, share: 0.25 },
  { label: 'Pollinator Meadow', priceAt: 10, share: 0.25 },
  { label: 'Butterfly Sanctuary', priceAt: 14, share: 0.25 },
  { label: 'Nature Reserve', priceAt: 18, share: 0.5 },
  { label: 'Wild Valley', priceAt: 20, share: 5 },
] as const;

export const RELEASE_GROWTH = 1.12;

export const BAND_RARITY: Record<BandId, number> = {
  backyard: 1,
  garden: 0.8,
  iconic: 0.6,
  specialist: 0.45,
  imperiled: 0.35,
};

/** Rounds to 2 significant figures so prices read cleanly. */
export const roundPrice = (n: number): number => {
  if (n < 100) return Math.round(n);
  const magnitude = 10 ** (Math.floor(Math.log10(n)) - 1);
  return Math.round(n / magnitude) * magnitude;
};

/** base × growth^i × accel^(i(i−1)/2): growth that itself grows. */
const curve = (base: number, growth: number, accel: number, i: number) =>
  base * growth ** i * accel ** ((i * (i - 1)) / 2);

const FIRST_HABITAT_TIER = SPECIES.findIndex((s) => s.band === 'garden');

/** The refined goods that rebuild a species' kind of habitat. */
const habitatGoods = (i: number): ResourceId[] => {
  switch (SPECIES[i].habitat) {
    case 'wetland':
      return ['clayPots'];
    case 'subtropical':
      return ['prisms'];
    case 'prairie':
      return ['richLoam', 'clayPots'];
    default:
      return ['richLoam'];
  }
};

/** Seeds cost a smaller share of the unlock price for the last species. */
const seedShareAt = (i: number) => {
  const { seedShare, lateSeedShare, seedEaseFrom } = TIER_CURVE;
  const t = Math.max(
    0,
    (i + 1 - seedEaseFrom) / (SPECIES.length - seedEaseFrom)
  );
  return seedShare + (lateSeedShare - seedShare) * t;
};

const goods = (ids: ResourceId[], amount: number): Cost =>
  Object.fromEntries(ids.map((id) => [id, roundPrice(amount)]));

/** Refined goods to unlock a species, from the Garden band on. */
const habitatFor = (i: number): Cost =>
  i < FIRST_HABITAT_TIER
    ? {}
    : goods(
        habitatGoods(i),
        TIER_CURVE.habitatBase *
          TIER_CURVE.habitatGrowth ** (i - FIRST_HABITAT_TIER)
      );

/**
 * What opening some plots costs, against their plain price, by plot number:
 * the 12th is worth coming back tomorrow for, and the last few are eased so
 * a daily player has them all in about six days. Nothing else in the plot
 * changes price.
 */
export const UNLOCK_LIFT: Partial<Record<number, number>> = {
  11: 2.5,
  12: 10,
  13: 4,
  14: 2,
  15: 1.4,
  18: 0.8,
  19: 0.5,
  20: 0.41,
};

export const PLOTS = Object.fromEntries(
  SPECIES.map((species, i) => {
    const unlockCost = roundPrice(
      curve(
        TIER_CURVE.unlockBase,
        TIER_CURVE.unlockGrowth,
        TIER_CURVE.unlockAccel,
        i
      )
    );
    const def: PlotDef = {
      id: species.id,
      order: i + 1,
      butterfly: species.butterfly,
      hostPlant: species.hostPlant,
      band: species.band,
      rarity: BAND_RARITY[species.band],
      unlockCost,
      habitatCost: habitatFor(i),
      seedCost: Math.max(1, roundPrice(unlockCost * seedShareAt(i))),
      plantFertilizerBase: roundPrice(
        TIER_CURVE.fertilizerBase * TIER_CURVE.fertilizerGrowth ** i
      ),
      plantWaterBase: roundPrice(
        TIER_CURVE.fertilizerBase *
          TIER_CURVE.fertilizerGrowth ** i *
          TIER_CURVE.waterInShare
      ),
      releaseBase: roundPrice(
        TIER_CURVE.releaseBase * TIER_CURVE.releaseGrowth ** i
      ),
      waterMult: TIER_CURVE.waterGrowth ** i,
      incomePerKaleidoscope: curve(
        TIER_CURVE.incomeBase,
        TIER_CURVE.incomeGrowth,
        TIER_CURVE.incomeAccel,
        i
      ),
    };
    return [species.id, def];
  })
) as Record<PlotId, PlotDef>;

export const plotsInBand = (band: BandId): PlotId[] =>
  PLOT_IDS.filter((id) => PLOTS[id].band === band);

export { BANDS };
export type { BandId };

// ------------------------------------------------------------------ growth

/** Cookie Clicker-style price growth for anything bought repeatedly. */
export const COST_GROWTH = 1.15;

export const GROWTH = {
  /**
   * Caterpillars per plant per second. Plots settle where spawning matches
   * hatching (spawn / hatchRate = about 6.7 a plant), below the cap of 10,
   * so spawning bonuses count until a plot fills, and then hatching and
   * cap bonuses do.
   */
  caterpillarSpawnPerPlant: 0.2,
  caterpillarCapPerPlant: 10,
  /** Fraction of caterpillars that pupate into chrysalises per second. */
  hatchRate: 0.03,
  /**
   * Fraction of chrysalises that open into butterflies per second, so a
   * chrysalis hangs about 20s (longer for rarer species). Once the stage
   * fills, butterflies arrive as fast as before, just a little later.
   */
  emergeRate: 0.05,
  /**
   * Water the first species' plants drink per second; later species drink
   * ×TIER_CURVE.waterGrowth more per tier (see PLOTS[id].waterMult).
   */
  plantWaterUse: 0.08,
  /** ± random variation applied to caterpillar spawning each tick. */
  jitter: 0.1,
};

/**
 * Clicking "Gather Nectar" gives clickFlat + clickPctOfIncome × income/s.
 * Every mine click also has a `rawChance` of turning up raw goods: one, or
 * `rawFindSec` seconds of what your gnomes find, if that's more.
 */
export const CLICK = {
  flat: 1,
  pctOfIncome: 0.05,
  rawChance: 0.02,
  rawFindSec: 5,
};

/** Which raw good each mine button can turn up (mushrooms find none). */
export const CLICK_RAW: Partial<Record<BaseResourceId, ResourceId>> = {
  crystalis: 'geodes',
  fertilizer: 'wormCastings',
  water: 'clay',
};

/** Raw goods, what their workshop refines them into, and the craft for it. */
export const MATERIAL_PAIRS = [
  { raw: 'geodes', refined: 'prisms', craft: 'gemCutting' },
  { raw: 'wormCastings', refined: 'richLoam', craft: 'soilMixing' },
  { raw: 'clay', refined: 'clayPots', craft: 'pottery' },
] as const satisfies readonly {
  raw: ResourceId;
  refined: ResourceId;
  craft: UpgradeId;
}[];

// ------------------------------------------------------------------ gnomes

/**
 * The nth gnome costs hireBaseCost × hireGrowth^n Nectar, plus
 * hireMushroomBase × hireMushroomGrowth^n Mushrooms to feed them on arrival.
 */
export const GNOMES = {
  hireBaseCost: 500,
  hireGrowth: 1.15,
  hireMushroomBase: 15,
  hireMushroomGrowth: 1.03,
};

export const HAPPINESS = {
  base: 60,
  perKaleidoscope: 2,
  maxGardenBonus: 30,
  /** Lost when every gnome is unemployed; scales with the unemployed share. */
  unemploymentPenalty: 20,
  /** Lost while the gnomes can't all eat. */
  hungerPenalty: 30,
  minMult: 0.5,
  maxMult: 1.25,
};

/**
 * Gnome upkeep (CivClicker's "citizens eat food"): each gnome eats
 * `perGnomePerSec` Mushrooms. When the pantry can't cover them, happiness
 * drops at once; after `graceSec` one gnome leaves every `leaveEverySec`,
 * idle gnomes first, until the rest can eat.
 */
export const GNOME_UPKEEP = {
  resource: 'mushrooms' as const,
  perGnomePerSec: 0.2,
  graceSec: 30,
  leaveEverySec: 5,
};

/** A daily player has about 140 gnomes after two days and 190 after twenty,
 *  so the Empire is something to reach for at the very end. */
export const SETTLEMENT_TITLES: { minPopulation: number; title: string }[] = [
  { minPopulation: 0, title: 'Empty Glade' },
  { minPopulation: 1, title: 'Gnome Camp' },
  { minPopulation: 5, title: 'Hamlet' },
  { minPopulation: 15, title: 'Village' },
  { minPopulation: 40, title: 'Town' },
  { minPopulation: 100, title: 'Gnome City' },
  { minPopulation: 150, title: 'Gnome Kingdom' },
  { minPopulation: 200, title: 'Gnome Empire' },
];

// ----------------------------------------------------------------- effects

export type EffectTarget =
  | 'clickFlat'
  | 'clickPctOfIncome'
  | 'gardenIncome'
  | 'releaseCost'
  | 'seedCost'
  | 'plantFertilizerCost'
  | 'plantWaterUse'
  | 'caterpillarSpawn'
  | 'caterpillarCapPerPlant'
  | 'hatchRate'
  /** How fast chrysalises open by themselves. */
  | 'emergeRate'
  | 'happiness'
  | 'gnomeUpkeep'
  | 'hireMushrooms'
  | 'clickPower'
  | 'sightingDelay'
  | 'sightingDuration'
  | `income.${PlotId}`
  | `cap.${ResourceId}`
  | `job.${JobId}`
  /** Output of a building that makes something on its own. */
  | `building.${BuildingId}`
  /** Spawning and hatching speed of one plot. */
  | `growth.${PlotId}`
  /** Flat amount each Compost, Fetch or Forage click adds. */
  | `gather.${GatherResourceId}`
  /** Seconds of that resource's gnome output each click adds too. */
  | `gatherSec.${GatherResourceId}`
  /** Chance a click on this button turns up a raw good. */
  | `rawChance.${BaseResourceId}`;

/** add: base + value. mult: ×(1 + value), so 0.25 is +25% and -0.15 is −15%. */
export interface Effect {
  target: EffectTarget;
  op: 'add' | 'mult';
  value: number;
}

export interface Requirement {
  upgrades?: UpgradeId[];
  plotsUnlocked?: number;
  buildings?: Partial<Record<BuildingId, number>>;
  /** Butterfly groups released from each listed plot. */
  kaleidoscopes?: Partial<Record<PlotId, number>>;
  /** Following this deity, or any deity. */
  deity?: DeityId | 'any';
  /** true: your deity's wonder is finished; false: it isn't yet. */
  wonder?: boolean;
  /** At least this devotion level to your deity. */
  devotion?: number;
}

// -------------------------------------------------------------------- jobs

export const JOB_IDS = [
  'forager',
  'waterCarrier',
  'composter',
  'crystalMiner',
  'gardener',
  'guardian',
  'gemCutter',
  'soilMixer',
  'potter',
  'builder',
] as const;
export type JobId = (typeof JOB_IDS)[number];

export interface JobDef {
  id: JobId;
  label: string;
  description: string;
  requires: Requirement;
  /** Base resource gathered per worker per second. */
  produces?: { resource: BaseResourceId; rate: number };
  /**
   * Also brings in a share of garden income, so the job keeps pace with the
   * garden. The share grows with the workers but levels off: see
   * gardenShare in selectors.ts.
   */
  gardenShare?: number;
  /** Raw by-product: rate × chance per worker per second once discovered. */
  rawDrop?: { resource: ResourceId; chance: number; discoveredBy: UpgradeId };
  /** Specialist: refines `rate` raw per worker per second into raw/ratio. */
  refines?: { from: ResourceId; to: ResourceId; rate: number; ratio: number };
  /** Specialists can only work in slots provided by this building. */
  building?: BuildingId;
  /** Applied once per gnome in this job (e.g. Gardeners speed up plots). */
  perWorkerEffect?: Effect;
}

const VILLAGE: Requirement = { upgrades: ['gnomeVillage'] };
const RAW_DROP_CHANCE = 0.15;
const REFINE_RATE = 0.2;
const REFINE_RATIO = 2;

export const JOBS: Record<JobId, JobDef> = {
  forager: {
    id: 'forager',
    label: 'Forager',
    description: 'Gathers mushrooms to feed the village.',
    requires: VILLAGE,
    produces: { resource: 'mushrooms', rate: 0.4 },
  },
  waterCarrier: {
    id: 'waterCarrier',
    label: 'Water Carrier',
    description: 'Fetches water from the stream.',
    requires: VILLAGE,
    produces: { resource: 'water', rate: 0.5 },
    rawDrop: {
      resource: 'clay',
      chance: RAW_DROP_CHANCE,
      discoveredBy: 'riverbankDigging',
    },
  },
  composter: {
    id: 'composter',
    label: 'Composter',
    description: 'Turns garden scraps into fertilizer.',
    requires: VILLAGE,
    produces: { resource: 'fertilizer', rate: 0.5 },
    rawDrop: {
      resource: 'wormCastings',
      chance: RAW_DROP_CHANCE,
      discoveredBy: 'wormFarming',
    },
  },
  crystalMiner: {
    id: 'crystalMiner',
    label: 'Nectar Gatherer',
    description:
      'Gathers Nectar from the wildflowers, plus a small share of garden income.',
    requires: VILLAGE,
    produces: { resource: 'crystalis', rate: 0.5 },
    gardenShare: 0.0007,
    rawDrop: {
      resource: 'geodes',
      chance: RAW_DROP_CHANCE,
      discoveredBy: 'geodeSifting',
    },
  },
  gardener: {
    id: 'gardener',
    label: 'Gardener',
    description:
      'Tends the plots: +5% caterpillar spawning each. 1 per planted plot turns away half of aphid swarms and blunts the rest.',
    requires: VILLAGE,
    perWorkerEffect: { target: 'caterpillarSpawn', op: 'mult', value: 0.05 },
  },
  guardian: {
    id: 'guardian',
    label: 'Guardian',
    description:
      'Guards against wasp raids. 1 for every 2 planted plots turns away half of raids and blunts the rest.',
    requires: { upgrades: ['waspWatch'] },
  },
  gemCutter: {
    id: 'gemCutter',
    label: 'Amber Polisher',
    description: 'Cures Resin into Amber at the Amber Workshop.',
    requires: { buildings: { gemWorkshop: 1 } },
    building: 'gemWorkshop',
    refines: {
      from: 'geodes',
      to: 'prisms',
      rate: REFINE_RATE,
      ratio: REFINE_RATIO,
    },
  },
  soilMixer: {
    id: 'soilMixer',
    label: 'Soil Mixer',
    description: 'Mixes Worm Castings into Rich Loam at the Potting Shed.',
    requires: { buildings: { pottingShed: 1 } },
    building: 'pottingShed',
    refines: {
      from: 'wormCastings',
      to: 'richLoam',
      rate: REFINE_RATE,
      ratio: REFINE_RATIO,
    },
  },
  potter: {
    id: 'potter',
    label: 'Potter',
    description: 'Fires Clay into Terra Cotta Pots at the Pottery Kiln.',
    requires: { buildings: { potteryKiln: 1 } },
    building: 'potteryKiln',
    refines: {
      from: 'clay',
      to: 'clayPots',
      rate: REFINE_RATE,
      ratio: REFINE_RATIO,
    },
  },
  builder: {
    id: 'builder',
    label: 'Wonder Builder',
    description: "Builds your deity's wonder, drawing materials as they go.",
    requires: { deity: 'any', wonder: false },
  },
};

// --------------------------------------------------------------- buildings

export const BUILDING_IDS = [
  'leafTent',
  'gnomeHut',
  'toadstoolCottage',
  'burrowHouse',
  'crystalVault',
  'springWell',
  'compostBin',
  'leafSilo',
  'waterTrough',
  'rainBarrel',
  'mushroomBasket',
  'rootCellar',
  'materialShed',
  'gemWorkshop',
  'pottingShed',
  'potteryKiln',
] as const;
export type BuildingId = (typeof BUILDING_IDS)[number];

export interface BuildingDef {
  id: BuildingId;
  label: string;
  description: string;
  category: 'housing' | 'garden' | 'storage' | 'workshop';
  /** Made by the building itself, no gnomes needed, per second each. */
  produces?: { resource: BaseResourceId; rate: number };
  baseCost: Cost;
  /** Each one built raises the next one's price by this factor. */
  costGrowth?: number;
  requires: Requirement;
  housing?: number;
  /** Storage each one adds, a flat amount: the price never rises. */
  storage?: Partial<Record<ResourceId, number>>;
  /** Garden income each one adds: 0.02 is +2%. */
  gardenIncome?: number;
  workerSlots?: number;
}

/**
 * Homes get pricier fast, so they stay a choice all game. Bigger homes
 * are cheaper per gnome and their price grows more slowly (tent ×1.35,
 * hut ×1.3, cottage and burrow ×1.25), so they stay the better deal
 * however many you have; their catch is refined goods.
 *
 * Storage has a fixed price, partly paid in what it stores, for a flat
 * amount of room. Room then grows only as fast as the gnomes who fill it.
 */
const WELL_GROWTH = 1.3;

export const BUILDINGS: Record<BuildingId, BuildingDef> = {
  leafTent: {
    id: 'leafTent',
    label: 'Leaf Tent',
    description: 'Houses 2 gnomes.',
    category: 'housing',
    baseCost: { crystalis: 60 },
    costGrowth: 1.35,
    requires: VILLAGE,
    housing: 2,
  },
  gnomeHut: {
    id: 'gnomeHut',
    label: 'Gnome Hut',
    description: 'Houses 4 gnomes.',
    category: 'housing',
    baseCost: { crystalis: 100 },
    costGrowth: 1.3,
    requires: VILLAGE,
    housing: 4,
  },
  toadstoolCottage: {
    id: 'toadstoolCottage',
    label: 'Toadstool Cottage',
    description: 'Houses 8 gnomes.',
    category: 'housing',
    baseCost: { crystalis: 160, clayPots: 8, richLoam: 8 },
    costGrowth: 1.25,
    requires: { upgrades: ['wormFarming', 'riverbankDigging'] },
    housing: 8,
  },
  burrowHouse: {
    id: 'burrowHouse',
    label: 'Burrow House',
    description: 'Houses 16 gnomes.',
    category: 'housing',
    baseCost: { crystalis: 240, prisms: 8, clayPots: 16 },
    costGrowth: 1.25,
    requires: { upgrades: ['geodeSifting', 'riverbankDigging'] },
    housing: 16,
  },
  // The id predates the Lens: old saves' vaults carry over as Lenses.
  crystalVault: {
    id: 'crystalVault',
    label: 'Nectar Feeder',
    description:
      'A dish of sugar water draws butterflies in: +1.5% garden income each.',
    category: 'garden',
    baseCost: { crystalis: 400 },
    requires: { plotsUnlocked: 1 },
    gardenIncome: 0.015,
  },
  springWell: {
    id: 'springWell',
    label: 'Spring Well',
    description: 'Draws 1 water/s from a hidden spring, with no gnomes.',
    category: 'garden',
    // Terra Cotta Pots grow with each well too, which keeps their number in check.
    baseCost: {
      crystalis: roundPrice(PLOTS.milkweed.unlockCost / 5),
      clayPots: 10,
    },
    costGrowth: WELL_GROWTH,
    requires: { plotsUnlocked: 9 },
    produces: { resource: 'water', rate: 1 },
  },
  compostBin: {
    id: 'compostBin',
    label: 'Compost Bin',
    description: 'Fertilizer storage +500 each.',
    category: 'storage',
    costGrowth: 1,
    baseCost: { crystalis: 150, fertilizer: 100 },
    requires: { plotsUnlocked: 1 },
    storage: { fertilizer: 500 },
  },
  leafSilo: {
    id: 'leafSilo',
    label: 'Leaf-Litter Silo',
    description: 'Fertilizer storage +5,000 each.',
    category: 'storage',
    costGrowth: 1,
    baseCost: { crystalis: 1_000, fertilizer: 250, richLoam: 10 },
    requires: { upgrades: ['wormFarming'] },
    storage: { fertilizer: 5_000 },
  },
  waterTrough: {
    id: 'waterTrough',
    label: 'Water Trough',
    description: 'Water storage +500 each.',
    category: 'storage',
    costGrowth: 1,
    baseCost: { crystalis: 150, water: 100 },
    requires: { plotsUnlocked: 1 },
    storage: { water: 500 },
  },
  rainBarrel: {
    id: 'rainBarrel',
    label: 'Rain Barrel',
    description: 'Water storage +5,000 each.',
    category: 'storage',
    costGrowth: 1,
    baseCost: { crystalis: 1_000, water: 400, clayPots: 5 },
    requires: { upgrades: ['riverbankDigging'] },
    storage: { water: 5_000 },
  },
  mushroomBasket: {
    id: 'mushroomBasket',
    label: 'Mushroom Basket',
    description: 'Mushroom storage +200 each.',
    category: 'storage',
    costGrowth: 1,
    baseCost: { crystalis: 150, mushrooms: 50 },
    requires: VILLAGE,
    storage: { mushrooms: 200 },
  },
  rootCellar: {
    id: 'rootCellar',
    label: 'Root Cellar',
    description: 'Mushroom storage +2,000 each.',
    category: 'storage',
    costGrowth: 1,
    baseCost: { crystalis: 1_000, mushrooms: 200, clayPots: 10 },
    requires: { upgrades: ['pottery'] },
    storage: { mushrooms: 2_000 },
  },
  materialShed: {
    id: 'materialShed',
    label: 'Material Shed',
    description: 'Raw goods storage +500 and refined goods +250 each.',
    category: 'storage',
    costGrowth: 1,
    baseCost: { crystalis: 800, geodes: 30, wormCastings: 30, clay: 30 },
    requires: {
      upgrades: ['geodeSifting', 'wormFarming', 'riverbankDigging'],
    },
    storage: {
      geodes: 500,
      wormCastings: 500,
      clay: 500,
      prisms: 250,
      richLoam: 250,
      clayPots: 250,
    },
  },
  gemWorkshop: {
    id: 'gemWorkshop',
    label: 'Amber Workshop',
    description: '2 Amber Polisher slots: Resin → Amber.',
    category: 'workshop',
    baseCost: { crystalis: 800, water: 200 },
    requires: { upgrades: ['gemCutting'] },
    workerSlots: 2,
  },
  pottingShed: {
    id: 'pottingShed',
    label: 'Potting Shed',
    description: '2 Soil Mixer slots: Worm Castings → Rich Loam.',
    category: 'workshop',
    baseCost: { crystalis: 600, fertilizer: 300 },
    requires: { upgrades: ['soilMixing'] },
    workerSlots: 2,
  },
  potteryKiln: {
    id: 'potteryKiln',
    label: 'Pottery Kiln',
    description: '2 Potter slots: Clay → Terra Cotta Pots.',
    category: 'workshop',
    baseCost: { crystalis: 600, water: 300 },
    requires: { upgrades: ['pottery'] },
    workerSlots: 2,
  },
};

// ---------------------------------------------------------------- upgrades

export const BASE_UPGRADE_IDS = [
  'gnomeVillage',
  'sturdyGloves',
  'ironPickaxes',
  'crystalDrills',
  'sturdyBuckets',
  'gardenPaths',
  'waspWatch',
  'geodeSifting',
  'wormFarming',
  'riverbankDigging',
  'gemCutting',
  'soilMixing',
  'pottery',
  'facetingWheel',
  'compostSieve',
  'glazedKiln',
  'prismLanterns',
  'sunCatchers',
  'crystalPickaxes',
  'gemLinedVault',
  'raisedBeds',
  'loamMulch',
  'hostPlantNursery',
  'seedlingPots',
  'puddlingDishes',
  'clayIrrigation',
  'prismGreenhouse',
  'keenEyes',
  'longWings',
  'shrine',
  'tradingPost',
  'deepWells',
  'artesianWells',
  'hiddenAquifer',
] as const;
export type BaseUpgradeId = (typeof BASE_UPGRADE_IDS)[number];

/**
 * Six upgrades per species, each doubling that species' garden income.
 * Each costs what unlocking a species `tiersAhead` tiers further on would,
 * so prices follow the tier curve. The last three also need refined goods
 * from the village: `goods` is which ('habitat' means the species' own
 * habitat goods) and `goodsMult` how many.
 */
export const SPECIES_UPGRADE_STEPS = [
  { step: 'hostPatch', label: 'Host Patch', groups: 1, tiersAhead: 1 },
  { step: 'nectarBorder', label: 'Nectar Border', groups: 5, tiersAhead: 1.5 },
  { step: 'rearingTent', label: 'Rearing Tent', groups: 15, tiersAhead: 2.25 },
  {
    step: 'waystation',
    label: 'Waystation',
    groups: 25,
    tiersAhead: 3,
    goods: 'wormCastings',
    goodsMult: 1.5,
  },
  {
    step: 'citizenScience',
    label: 'Citizen Science',
    groups: 50,
    tiersAhead: 4,
    goods: 'prisms',
    goodsMult: 3,
  },
  {
    step: 'habitatRestoration',
    label: 'Habitat Restoration',
    groups: 100,
    tiersAhead: 5,
    goods: 'habitat',
    goodsMult: 9,
  },
] as const;
export type SpeciesUpgradeStep = (typeof SPECIES_UPGRADE_STEPS)[number]['step'];
export type SpeciesUpgradeId = `${PlotId}.${SpeciesUpgradeStep}`;

/**
 * Village upgrades that come back stronger: levels II–IV repeat the base
 * upgrade's effect for steeply more refined goods, later in the game.
 */
export const TIERED_LINES = [
  { base: 'ironPickaxes', goods: { wormCastings: 30, mushrooms: 20 } },
  { base: 'crystalDrills', goods: { geodes: 30 } },
  { base: 'sturdyBuckets', goods: { clay: 30, mushrooms: 20 } },
  { base: 'facetingWheel', goods: { geodes: 25 } },
  { base: 'crystalPickaxes', goods: { geodes: 25 } },
  { base: 'compostSieve', goods: { wormCastings: 25, mushrooms: 25 } },
  { base: 'glazedKiln', goods: { clay: 30 } },
  { base: 'gardenPaths', goods: { richLoam: 15, clayPots: 15 } },
  { base: 'prismLanterns', goods: { prisms: 25 } },
  { base: 'hostPlantNursery', goods: { richLoam: 30 } },
  { base: 'puddlingDishes', goods: { clayPots: 30 } },
  { base: 'loamMulch', goods: { wormCastings: 30 } },
  {
    base: 'clayIrrigation',
    goods: { clayPots: 30 },
    description: 'Plants use another 10% less water.',
    effects: [{ target: 'plantWaterUse', op: 'mult', value: -0.1 }],
  },
] as const satisfies readonly {
  base: BaseUpgradeId;
  goods: Cost;
  /** Levels II–IV say and do this instead of repeating level I. */
  description?: string;
  effects?: readonly Effect[];
}[];

/** Level, its numeral, plots needed to see it, and its goods multiplier. */
export const TIER_LEVELS = [
  { level: 2, numeral: 'II', plots: 7, goodsMult: 4 },
  { level: 3, numeral: 'III', plots: 11, goodsMult: 16 },
  { level: 4, numeral: 'IV', plots: 15, goodsMult: 64 },
] as const;

type TieredBase = (typeof TIERED_LINES)[number]['base'];
export type TieredUpgradeId =
  `${TieredBase}${(typeof TIER_LEVELS)[number]['level']}`;
export type MushroomUpgradeId = `mushroom.${MushroomId}`;
/**
 * Garden crafts: upgrades paid for only in materials, so full stores always
 * have somewhere to go. The one-off ones unlock as the garden grows.
 */
export const CRAFT_IDS = [
  'resinLanterns',
  'wormTea',
  'potSaucers',
  'amberWindows',
  'loamBeds',
  'mudBricks',
  'resinVarnish',
  'wormHotels',
  'claySluices',
  'amberHives',
  'pottedNectary',
  'loamCaps',
  'mosaicPaths',
  'amberIncubator',
  'livingSoil',
  'terracottaAqueduct',
  'amberConservatory',
  'gnomeMosaic',
] as const;
export type CraftId = (typeof CRAFT_IDS)[number];

/** Masterworks: crafts with many levels, each pricier than the last. */
export const MASTERWORK_IDS = [
  'amberSundial',
  'loamRosette',
  'potFountain',
] as const;
export type MasterworkId = (typeof MASTERWORK_IDS)[number];
export type CraftUpgradeId =
  `craft.${CraftId}` | `masterwork.${MasterworkId}.${number}`;
export type WonderUpgradeId = `wonder.${DeityId}`;
export type DevotionUpgradeId = `devotion.${DeityId}.${number}`;
/** Hand tools for each gathering button, three levels each. */
export const GATHER_TOOLS = [
  {
    resource: 'fertilizer',
    base: 'compostFork',
    label: 'Compost Fork',
    unit: 'Fertilizer',
    workers: 'Composters',
    raw: 'wormCastings',
    discover: 'wormFarming',
  },
  {
    resource: 'water',
    base: 'yokeAndPails',
    label: 'Yoke and Pails',
    unit: 'Water',
    workers: 'Water Carriers',
    raw: 'clay',
    discover: 'riverbankDigging',
  },
  {
    resource: 'mushrooms',
    base: 'foragersBasket',
    label: "Forager's Basket",
    unit: 'Mushrooms',
    workers: 'Foragers',
    raw: 'geodes',
    discover: 'geodeSifting',
  },
] as const satisfies readonly {
  resource: GatherResourceId;
  base: string;
  label: string;
  unit: string;
  workers: string;
  raw: ResourceId;
  discover: BaseUpgradeId;
}[];

/**
 * What each level adds per click: a flat amount, seconds of the gnomes'
 * output (so clicks keep pace with the village), and whether that button's
 * raw-good finds double. Unlocks at `plots`; Nectar follows the tier curve.
 */
export const GATHER_TOOL_LEVELS = [
  { level: 1, numeral: '', flat: 1, sec: 0, finds: false, plots: 2 },
  { level: 2, numeral: ' II', flat: 5, sec: 1, finds: false, plots: 5 },
  { level: 3, numeral: ' III', flat: 25, sec: 2, finds: true, plots: 9 },
  { level: 4, numeral: ' IV', flat: 100, sec: 3, finds: false, plots: 13 },
  { level: 5, numeral: ' V', flat: 500, sec: 5, finds: false, plots: 17 },
] as const;

type GatherToolLevel = (typeof GATHER_TOOL_LEVELS)[number]['level'];
/** Raw goods each level after the first costs. */
const GATHER_TOOL_GOODS: Record<Exclude<GatherToolLevel, 1>, number> = {
  2: 40,
  3: 160,
  4: 640,
  5: 1_600,
};
type GatherToolBase = (typeof GATHER_TOOLS)[number]['base'];
export type GatherUpgradeId =
  GatherToolBase | `${GatherToolBase}${Exclude<GatherToolLevel, 1>}`;
export const gatherUpgradeId = (
  base: GatherToolBase,
  level: GatherToolLevel
): GatherUpgradeId => (level === 1 ? base : `${base}${level}`);
export const GATHER_UPGRADE_IDS: GatherUpgradeId[] = GATHER_TOOLS.flatMap(
  ({ base }) =>
    GATHER_TOOL_LEVELS.map(({ level }) => gatherUpgradeId(base, level))
);

/**
 * Nectar blends: a steady run of small garden income boosts, so there's
 * always something to buy between the big upgrades. Each species from
 * BLENDS.fromPlot on brings a few, and the last ones come after them all.
 */
export const BLENDS = {
  fromPlot: 5,
  /** Blends per species, and per species from latePlot on. */
  perPlot: 2,
  latePerPlot: 4,
  latePlot: 13,
  /** A species' blends run between these shares of its unlock price. */
  minShare: 0.1,
  maxShare: 1,
  /** Blends after the last species, each `growth` dearer. */
  extra: 12,
  growth: 1.8,
  /** Garden income each adds; the ones after the last species add more. */
  bonus: 0.01,
  extraBonus: 0.02,
};

export const BLEND_FLOWERS = [
  'Black-Eyed Susan',
  'Dandelion',
  'Purple Coneflower',
  'Wild Bergamot',
  'Lanceleaf Coreopsis',
  'New England Aster',
  'Showy Goldenrod',
  'Blazing Star',
  'Oxeye Sunflower',
  'Joe-Pye Weed',
  'Ironweed',
  'Foxglove Beardtongue',
  'Mountain Mint',
  'Prairie Phlox',
  'Blue Vervain',
  'Blue False Indigo',
  'Cardinal Flower',
  'Great Blue Lobelia',
  'Sneezeweed',
  "Culver's Root",
  'Boneset',
  'Obedient Plant',
  'Rattlesnake Master',
  'Cup Plant',
] as const;
export type BlendFlower = (typeof BLEND_FLOWERS)[number];

/** Each time round the flowers, the blends are a finer grade. */
const BLEND_GRADES = ['', 'Golden', 'Aged', 'Royal'] as const;

export interface BlendInfo {
  flower: BlendFlower;
  grade: (typeof BLEND_GRADES)[number];
}

interface Blend extends BlendInfo {
  plots: number;
  price: number;
  bonus: number;
}

const BLEND_LIST: Blend[] = (() => {
  const slots: { plots: number; price: number; bonus: number }[] = [];
  for (let plots = BLENDS.fromPlot; plots <= PLOT_IDS.length; plots++) {
    const n = plots >= BLENDS.latePlot ? BLENDS.latePerPlot : BLENDS.perPlot;
    for (let k = 0; k < n; k++) {
      const share =
        BLENDS.minShare * (BLENDS.maxShare / BLENDS.minShare) ** (k / (n - 1));
      slots.push({
        plots,
        price: PLOTS[PLOT_IDS[plots - 1]].unlockCost * share,
        bonus: BLENDS.bonus,
      });
    }
  }
  const last = slots[slots.length - 1];
  for (let k = 1; k <= BLENDS.extra; k++) {
    slots.push({
      plots: last.plots,
      price: last.price * BLENDS.growth ** k,
      bonus: BLENDS.extraBonus,
    });
  }
  return slots.map(({ plots, price, bonus }, i) => ({
    flower: BLEND_FLOWERS[i % BLEND_FLOWERS.length],
    grade: BLEND_GRADES[Math.floor(i / BLEND_FLOWERS.length)],
    plots,
    price: roundPrice(price),
    bonus,
  }));
})();

export type BlendUpgradeId = `blend.${number}`;
export const BLEND_UPGRADE_IDS: BlendUpgradeId[] = BLEND_LIST.map(
  (_, i) => `blend.${i + 1}` as const
);

export type UpgradeId =
  | BaseUpgradeId
  | BlendUpgradeId
  | DevotionUpgradeId
  | GatherUpgradeId
  | TieredUpgradeId
  | SpeciesUpgradeId
  | MushroomUpgradeId
  | WonderUpgradeId
  | CraftUpgradeId;

export const mushroomUpgradeId = (id: MushroomId): MushroomUpgradeId =>
  `mushroom.${id}`;
export const MUSHROOM_UPGRADE_IDS: MushroomUpgradeId[] =
  MUSHROOM_IDS.map(mushroomUpgradeId);

export const TIERED_UPGRADE_IDS: TieredUpgradeId[] = TIERED_LINES.flatMap(
  ({ base }) => TIER_LEVELS.map(({ level }) => `${base}${level}` as const)
);

export const SPECIES_UPGRADE_IDS: SpeciesUpgradeId[] = PLOT_IDS.flatMap(
  (plot) => SPECIES_UPGRADE_STEPS.map(({ step }) => `${plot}.${step}` as const)
);

export const wonderUpgradeId = (id: DeityId): WonderUpgradeId => `wonder.${id}`;
export const WONDER_UPGRADE_IDS: WonderUpgradeId[] =
  DEITY_IDS.map(wonderUpgradeId);

export const MASTERWORK_LEVELS = 20;
export const masterworkUpgradeId = (
  id: MasterworkId,
  level: number
): CraftUpgradeId => `masterwork.${id}.${level}`;
export const CRAFT_UPGRADE_IDS: CraftUpgradeId[] = [
  ...CRAFT_IDS.map((id) => `craft.${id}` as const),
  ...MASTERWORK_IDS.flatMap((id) =>
    Array.from({ length: MASTERWORK_LEVELS }, (_, i) =>
      masterworkUpgradeId(id, i + 1)
    )
  ),
];

export const UPGRADE_IDS: UpgradeId[] = [
  ...BASE_UPGRADE_IDS,
  ...GATHER_UPGRADE_IDS,
  ...TIERED_UPGRADE_IDS,
  ...BLEND_UPGRADE_IDS,
  ...CRAFT_UPGRADE_IDS,
  ...MUSHROOM_UPGRADE_IDS,
  ...WONDER_UPGRADE_IDS,
  ...DEITY_IDS.flatMap((deity) =>
    [10, 20, 30, 40, 50, 60, 70, 80, 90, 100].map(
      (level) => `devotion.${deity}.${level}` as DevotionUpgradeId
    )
  ),
  ...SPECIES_UPGRADE_IDS,
];

export interface UpgradeDef {
  id: UpgradeId;
  label: string;
  description: string;
  cost: Cost;
  requires: Requirement;
  effects: Effect[];
  /** Species upgrades are grouped together in the store. */
  species?: PlotId;
  /** Mushroom kinds are grouped together and grow in the Mushroom Garden. */
  mushroom?: MushroomId;
  /** Nectar blends: small, regular garden income boosts. */
  blend?: BlendInfo;
  /** Paid for only in materials. */
  craft?: boolean;
  /** The gift a deity's finished wonder unlocks. */
  wonder?: DeityId;
  /** Unlocked by devotion to this deity; lost on renouncing. */
  devotion?: DeityId;
}

const mult = (target: EffectTarget, value: number): Effect => ({
  target,
  op: 'mult',
  value,
});
const add = (target: EffectTarget, value: number): Effect => ({
  target,
  op: 'add',
  value,
});

const BASE_UPGRADES: Record<BaseUpgradeId, UpgradeDef> = {
  gnomeVillage: {
    id: 'gnomeVillage',
    label: 'Gnome Village',
    description: 'Gnomes move in. Hire them, house them, give them jobs.',
    cost: { crystalis: 500, mushrooms: 30 },
    requires: { plotsUnlocked: 1 },
    effects: [],
  },
  sturdyGloves: {
    id: 'sturdyGloves',
    label: 'Sturdy Gloves',
    description: `+1 ${CURRENCY_NAME} per click.`,
    cost: { crystalis: 400 },
    requires: { plotsUnlocked: 1 },
    effects: [add('clickFlat', 1)],
  },
  ironPickaxes: {
    id: 'ironPickaxes',
    label: 'Iron Pitchforks',
    description: 'Composters work 25% faster.',
    cost: { crystalis: 15_000, mushrooms: 60 },
    requires: VILLAGE,
    effects: [mult('job.composter', 0.25)],
  },
  crystalDrills: {
    id: 'crystalDrills',
    label: 'Honey Dippers',
    description: 'Nectar Gatherers work 25% faster.',
    cost: { crystalis: 20_000 },
    requires: VILLAGE,
    effects: [mult('job.crystalMiner', 0.25)],
  },
  sturdyBuckets: {
    id: 'sturdyBuckets',
    label: 'Sturdy Buckets',
    description: 'Water Carriers work 25% faster.',
    cost: { crystalis: 10_000, water: 300, mushrooms: 60 },
    requires: VILLAGE,
    effects: [mult('job.waterCarrier', 0.25)],
  },
  gardenPaths: {
    id: 'gardenPaths',
    label: 'Garden Paths',
    description: 'Visitors linger: garden income +25%.',
    cost: { crystalis: 10_000 },
    requires: { plotsUnlocked: 2 },
    effects: [mult('gardenIncome', 0.25)],
  },
  waspWatch: {
    id: 'waspWatch',
    label: 'Wasp Watch',
    description: 'Unlocks the Guardian job to defend against wasp raids.',
    cost: { crystalis: 3_000, mushrooms: 40 },
    requires: VILLAGE,
    effects: [],
  },
  geodeSifting: {
    id: 'geodeSifting',
    label: 'Resin Tapping',
    description: 'Nectar Gatherers sometimes bring back Resin from the trees.',
    cost: { crystalis: 600 },
    requires: VILLAGE,
    effects: [],
  },
  wormFarming: {
    id: 'wormFarming',
    label: 'Worm Farming',
    description: 'Composters sometimes collect Worm Castings.',
    cost: { crystalis: 300, fertilizer: 200 },
    requires: VILLAGE,
    effects: [],
  },
  riverbankDigging: {
    id: 'riverbankDigging',
    label: 'Riverbank Digging',
    description: 'Water Carriers sometimes bring back Clay.',
    cost: { crystalis: 300, water: 200 },
    requires: VILLAGE,
    effects: [],
  },
  // Workshops: each needs its own craft, learned once raw goods turn up.
  gemCutting: {
    id: 'gemCutting',
    label: 'Amber Polishing',
    description:
      'Unlocks the Amber Workshop, where Amber Polishers turn Resin into Amber.',
    cost: { geodes: 10, crystalis: 1_500 },
    requires: VILLAGE,
    effects: [],
  },
  soilMixing: {
    id: 'soilMixing',
    label: 'Soil Mixing',
    description:
      'Unlocks the Potting Shed, where Soil Mixers turn Worm Castings into Rich Loam.',
    cost: { wormCastings: 10, crystalis: 1_500 },
    requires: VILLAGE,
    effects: [],
  },
  pottery: {
    id: 'pottery',
    label: 'Pottery',
    description:
      'Unlocks the Pottery Kiln, where Potters fire Clay into Terra Cotta Pots.',
    cost: { clay: 10, crystalis: 1_500 },
    requires: VILLAGE,
    effects: [],
  },
  facetingWheel: {
    id: 'facetingWheel',
    label: 'Polishing Wheel',
    description: 'Amber Polishers work 50% faster.',
    cost: { geodes: 45, crystalis: 20_000 },
    requires: { buildings: { gemWorkshop: 1 } },
    effects: [mult('job.gemCutter', 0.5)],
  },
  compostSieve: {
    id: 'compostSieve',
    label: 'Compost Sieve',
    description: 'Soil Mixers work 50% faster.',
    cost: { wormCastings: 45, crystalis: 20_000, mushrooms: 100 },
    requires: { buildings: { pottingShed: 1 } },
    effects: [mult('job.soilMixer', 0.5)],
  },
  glazedKiln: {
    id: 'glazedKiln',
    label: 'Glazed Kiln',
    description: 'Potters work twice as fast.',
    cost: { clay: 60, crystalis: 25_000 },
    requires: { buildings: { potteryKiln: 1 } },
    effects: [mult('job.potter', 1)],
  },
  prismLanterns: {
    id: 'prismLanterns',
    label: 'Amber Lanterns',
    description: 'Warm amber light draws admirers: garden income +25%.',
    cost: { prisms: 40, crystalis: 50_000 },
    requires: { upgrades: ['geodeSifting'] },
    effects: [mult('gardenIncome', 0.25)],
  },
  sunCatchers: {
    id: 'sunCatchers',
    label: 'Sun Catchers',
    description: 'The light attracts butterflies: releasing costs 15% less.',
    cost: { prisms: 60, crystalis: 30_000 },
    requires: { upgrades: ['geodeSifting'] },
    effects: [mult('releaseCost', -0.15)],
  },
  crystalPickaxes: {
    id: 'crystalPickaxes',
    label: 'Golden Spoons',
    description: 'Clicks gain +2% of your Nectar per second.',
    cost: { geodes: 40, crystalis: 20_000 },
    requires: { upgrades: ['geodeSifting'] },
    effects: [add('clickPctOfIncome', 0.02)],
  },
  // The id is from when Nectar had a cap; old saves keep the purchase.
  gemLinedVault: {
    id: 'gemLinedVault',
    label: 'Amber Display',
    description:
      'Visitors come to see insects caught in amber: garden income +15%.',
    cost: { prisms: 80, crystalis: 100_000 },
    requires: { upgrades: ['geodeSifting'] },
    effects: [mult('gardenIncome', 0.15)],
  },
  raisedBeds: {
    id: 'raisedBeds',
    label: 'Raised Beds',
    description: 'Each plant supports 15 caterpillars instead of 10.',
    cost: { richLoam: 60, crystalis: 100_000 },
    requires: { upgrades: ['wormFarming'] },
    effects: [add('caterpillarCapPerPlant', 5)],
  },
  loamMulch: {
    id: 'loamMulch',
    label: 'Loam Mulch',
    description: 'Planting costs 25% less Fertilizer.',
    cost: { wormCastings: 60, crystalis: 20_000 },
    requires: { upgrades: ['wormFarming'] },
    effects: [mult('plantFertilizerCost', -0.25)],
  },
  hostPlantNursery: {
    id: 'hostPlantNursery',
    label: 'Host Plant Nursery',
    description: 'Caterpillars spawn 20% faster.',
    cost: { richLoam: 60, crystalis: 50_000 },
    requires: { upgrades: ['wormFarming'] },
    effects: [mult('caterpillarSpawn', 0.2)],
  },
  seedlingPots: {
    id: 'seedlingPots',
    label: 'Seedling Pots',
    description: 'Fewer seeds fail: seeds cost 25% less.',
    cost: { clay: 45, crystalis: 10_000 },
    requires: { upgrades: ['riverbankDigging'] },
    effects: [mult('seedCost', -0.25)],
  },
  puddlingDishes: {
    id: 'puddlingDishes',
    label: 'Puddling Dishes',
    description:
      'Butterflies sip minerals from wet clay: hatching is 20% faster.',
    cost: { clayPots: 50, crystalis: 50_000 },
    requires: { upgrades: ['riverbankDigging'] },
    effects: [mult('hatchRate', 0.2)],
  },
  clayIrrigation: {
    id: 'clayIrrigation',
    label: 'Clay Irrigation',
    description: 'Plants use 30% less water.',
    cost: { clayPots: 40, crystalis: 20_000 },
    requires: { upgrades: ['riverbankDigging'] },
    effects: [mult('plantWaterUse', -0.3)],
  },
  prismGreenhouse: {
    id: 'prismGreenhouse',
    label: 'Amber Greenhouse',
    description: 'Caterpillars spawn 30% faster in every plot.',
    cost: { prisms: 80, clayPots: 80, crystalis: 200_000 },
    requires: { upgrades: ['geodeSifting', 'riverbankDigging'] },
    effects: [mult('caterpillarSpawn', 0.3)],
  },
  keenEyes: {
    id: 'keenEyes',
    label: 'Keen Eyes',
    description: 'Rare sightings happen 25% more often.',
    cost: { crystalis: 20_000 },
    requires: { plotsUnlocked: 3 },
    effects: [mult('sightingDelay', -0.2)],
  },
  longWings: {
    id: 'longWings',
    label: 'Long Wings',
    description: 'Rare sightings stay twice as long.',
    cost: { crystalis: 2_000_000 },
    requires: { plotsUnlocked: 5 },
    effects: [mult('sightingDuration', 1)],
  },
  tradingPost: {
    id: 'tradingPost',
    label: 'Trading Post',
    description:
      'A trader sets up shop under a giant toadstool: buy and sell any resource for Nectar.',
    cost: { crystalis: PLOTS[PLOT_IDS[4]].unlockCost, clay: 30 },
    requires: {
      upgrades: ['gnomeVillage', 'riverbankDigging'],
      plotsUnlocked: 5,
    },
    effects: [],
  },
  deepWells: {
    id: 'deepWells',
    label: 'Deep Wells',
    description: 'Spring Wells draw twice as much water.',
    cost: { crystalis: PLOTS[PLOT_IDS[10]].unlockCost, clayPots: 120 },
    requires: { buildings: { springWell: 1 }, plotsUnlocked: 11 },
    effects: [mult('building.springWell', 1)],
  },
  artesianWells: {
    id: 'artesianWells',
    label: 'Artesian Wells',
    description: 'The springs rise on their own: Spring Wells ×2 again.',
    cost: { crystalis: PLOTS[PLOT_IDS[13]].unlockCost, clayPots: 480 },
    requires: { upgrades: ['deepWells'], plotsUnlocked: 14 },
    effects: [mult('building.springWell', 1)],
  },
  hiddenAquifer: {
    id: 'hiddenAquifer',
    label: 'Hidden Aquifer',
    description: 'A whole lake under the garden: Spring Wells ×2 again.',
    cost: { crystalis: PLOTS[PLOT_IDS[16]].unlockCost, clayPots: 1_200 },
    requires: { upgrades: ['artesianWells'], plotsUnlocked: 17 },
    effects: [mult('building.springWell', 1)],
  },
  shrine: {
    id: 'shrine',
    label: 'Raise a Shrine',
    description:
      'A shrine in the garden. Choose a deity to follow, and build its wonder.',
    cost: {
      crystalis: PLOTS.spicebush.unlockCost,
      prisms: 40,
      clayPots: 40,
      mushrooms: 100,
    },
    requires: { plotsUnlocked: 10 },
    effects: [],
  },
};

/** Refined goods for one species upgrade step (none for the first three). */
const speciesStepGoods = (
  tier: number,
  stepDef: (typeof SPECIES_UPGRADE_STEPS)[number]
): Cost => {
  if (!('goods' in stepDef)) return {};
  const amount =
    TIER_CURVE.speciesGoodsBase *
    TIER_CURVE.speciesGoodsGrowth ** tier *
    stepDef.goodsMult;
  const ids =
    stepDef.goods === 'habitat' ? habitatGoods(tier) : [stepDef.goods];
  return goods(ids, amount);
};

const SPECIES_UPGRADES = Object.fromEntries(
  PLOT_IDS.flatMap((plot, tier) =>
    SPECIES_UPGRADE_STEPS.map((stepDef) => {
      const { step, label, groups, tiersAhead } = stepDef;
      const id: SpeciesUpgradeId = `${plot}.${step}`;
      const def: UpgradeDef = {
        id,
        label: `${PLOTS[plot].butterfly}: ${label}`,
        description: `${PLOTS[plot].butterfly} income ×2.`,
        cost: {
          crystalis: roundPrice(
            PLOTS[plot].unlockCost * TIER_CURVE.unlockGrowth ** tiersAhead
          ),
          ...speciesStepGoods(tier, stepDef),
        },
        requires: { kaleidoscopes: { [plot]: groups } },
        effects: [mult(`income.${plot}`, 1)],
        species: plot,
      };
      return [id, def];
    })
  )
) as Record<SpeciesUpgradeId, UpgradeDef>;

const TIERED_UPGRADES = Object.fromEntries(
  TIERED_LINES.flatMap((line) =>
    TIER_LEVELS.map(({ level, numeral, plots, goodsMult }) => {
      const { base, goods: lineGoods } = line;
      const id: TieredUpgradeId = `${base}${level}`;
      const previous = (
        level === 2 ? base : `${base}${level - 1}`
      ) as UpgradeId;
      const def: UpgradeDef = {
        ...BASE_UPGRADES[base],
        id,
        label: `${BASE_UPGRADES[base].label} ${numeral}`,
        ...('description' in line && { description: line.description }),
        ...('effects' in line && { effects: [...line.effects] }),
        cost: {
          ...Object.fromEntries(
            Object.entries(lineGoods).map(([r, n]) => [r, n * goodsMult])
          ),
          crystalis: PLOTS[PLOT_IDS[plots - 1]].unlockCost,
        },
        requires: { upgrades: [previous], plotsUnlocked: plots },
      };
      return [id, def];
    })
  )
) as Record<TieredUpgradeId, UpgradeDef>;

/** Every kind also feeds the village: Foragers ×1.15. */
const MUSHROOM_FORAGE_BOOST = 0.15;
const WORKSHOP_JOBS = ['gemCutter', 'soilMixer', 'potter'] as const;

/** Plots needed, Mushrooms and extra goods, and the kind's own perk. */
const MUSHROOM_KINDS: Record<
  MushroomId,
  {
    plots: number;
    mushrooms: number;
    goods?: Cost;
    perk: string;
    effects: Effect[];
  }
> = {
  oyster: {
    plots: 0,
    mushrooms: 50,
    perk: 'Foragers +25%.',
    effects: [mult('job.forager', 0.25 - MUSHROOM_FORAGE_BOOST)],
  },
  shaggyMane: {
    plots: 6,
    mushrooms: 80,
    perk: 'Mushroom storage ×1.25.',
    effects: [mult('cap.mushrooms', 0.25)],
  },
  chanterelle: {
    plots: 7,
    mushrooms: 120,
    perk: '+5 happiness.',
    effects: [add('happiness', 5)],
  },
  morel: {
    plots: 8,
    mushrooms: 160,
    perk: 'Hiring takes 15% fewer Mushrooms.',
    effects: [mult('hireMushrooms', -0.15)],
  },
  chickenOfTheWoods: {
    plots: 9,
    mushrooms: 200,
    goods: { wormCastings: 60 },
    perk: 'Gnomes eat 15% less.',
    effects: [mult('gnomeUpkeep', -0.15)],
  },
  lionsMane: {
    plots: 10,
    mushrooms: 260,
    goods: { clay: 60 },
    perk: 'Workshops refine 15% faster.',
    effects: WORKSHOP_JOBS.map((job) => mult(`job.${job}`, 0.15)),
  },
  henOfTheWoods: {
    plots: 12,
    mushrooms: 320,
    goods: { richLoam: 80 },
    perk: 'Caterpillars spawn 10% faster.',
    effects: [mult('caterpillarSpawn', 0.1)],
  },
  kingBolete: {
    plots: 14,
    mushrooms: 400,
    goods: { prisms: 80, richLoam: 80 },
    perk: 'Every gnome job +10%.',
    effects: JOB_IDS.map((job) => mult(`job.${job}`, 0.1)),
  },
};

const MUSHROOM_UPGRADES = Object.fromEntries(
  MUSHROOM_IDS.map((kind, i) => {
    const {
      plots,
      mushrooms,
      goods: extra,
      perk,
      effects,
    } = MUSHROOM_KINDS[kind];
    const id = mushroomUpgradeId(kind);
    const def: UpgradeDef = {
      id,
      label: `${MUSHROOMS[kind].name} Mushrooms`,
      // The first kind's perk is its Forager boost, so it says only that.
      description:
        i === 0
          ? `Grow ${MUSHROOMS[kind].name} mushrooms: ${perk}`
          : `Grow ${MUSHROOMS[kind].name} mushrooms: Foragers +15%. ${perk}`,
      cost: {
        crystalis: plots ? PLOTS[PLOT_IDS[plots - 1]].unlockCost : 2_000,
        mushrooms,
        ...extra,
      },
      requires:
        i === 0
          ? VILLAGE
          : {
              upgrades: [mushroomUpgradeId(MUSHROOM_IDS[i - 1])],
              plotsUnlocked: plots,
            },
      effects: [mult('job.forager', MUSHROOM_FORAGE_BOOST), ...effects],
      mushroom: kind,
    };
    return [id, def];
  })
) as Record<MushroomUpgradeId, UpgradeDef>;

// ------------------------------------------------------- deities, wonders

/** Labor a wonder needs: gnome-seconds of building at 100% efficiency. */
export const WONDER = {
  labor: 400_000,
  /** Renouncing costs this × the shrine's Nectar, doubling each time. */
  renounceMult: 5,
};

export interface DeityKind {
  /** What following this deity says it does, and does. */
  blessing: string;
  blessingEffects: Effect[];
  /** Everything the wonder uses, drawn in step with its labor. */
  materials: Cost;
  /** The finished wonder's gift: what it says, costs and does. */
  gift: string;
  giftCost: Cost;
  giftEffects: Effect[];
}

export const DEITY_KINDS: Record<DeityId, DeityKind> = {
  sun: {
    blessing: 'Nectar Gatherers +50%, garden income +5%.',
    blessingEffects: [
      mult('job.crystalMiner', 0.5),
      mult('gardenIncome', 0.05),
    ],
    // Priced from the tier the shrine opens at. Builders then draw about
    // the same share of Nectar income (~7%) as the other wonders draw of
    // theirs, about 9,500/s each.
    materials: {
      crystalis: roundPrice(PLOTS[PLOT_IDS[9]].unlockCost * 25),
      prisms: 2_000,
    },
    gift: 'Garden income +15%, Nectar Gatherers ×2.',
    giftCost: { crystalis: PLOTS[PLOT_IDS[12]].unlockCost },
    giftEffects: [mult('gardenIncome', 0.15), mult('job.crystalMiner', 1)],
  },
  water: {
    blessing: 'Water Carriers +50%, water storage ×1.5.',
    blessingEffects: [mult('job.waterCarrier', 0.5), mult('cap.water', 0.5)],
    materials: { water: 20_000, clayPots: 1_500 },
    gift: 'Plants drink 50% less, Water Carriers ×2, hatching +30%.',
    giftCost: { crystalis: PLOTS[PLOT_IDS[12]].unlockCost },
    giftEffects: [
      mult('plantWaterUse', -0.5),
      mult('job.waterCarrier', 1),
      mult('hatchRate', 0.3),
    ],
  },
  earth: {
    blessing: 'Composters +50%, Soil Mixers +25%.',
    blessingEffects: [mult('job.composter', 0.5), mult('job.soilMixer', 0.25)],
    materials: { fertilizer: 20_000, richLoam: 1_500 },
    gift: 'Planting needs 50% less fertilizer, Composters and Soil Mixers ×2, caterpillars spawn 30% faster.',
    giftCost: { crystalis: PLOTS[PLOT_IDS[12]].unlockCost },
    giftEffects: [
      mult('plantFertilizerCost', -0.5),
      mult('job.composter', 1),
      mult('job.soilMixer', 1),
      mult('caterpillarSpawn', 0.3),
    ],
  },
  fungi: {
    blessing: 'Foragers +50%, gnomes eat 15% less.',
    blessingEffects: [mult('job.forager', 0.5), mult('gnomeUpkeep', -0.15)],
    materials: { mushrooms: 15_000, richLoam: 800, clayPots: 800 },
    gift: 'Gnomes eat 50% less, Foragers ×2, +15 happiness, caterpillars spawn 25% faster.',
    giftCost: { crystalis: PLOTS[PLOT_IDS[12]].unlockCost },
    giftEffects: [
      mult('gnomeUpkeep', -0.5),
      mult('job.forager', 1),
      add('happiness', 15),
      mult('caterpillarSpawn', 0.25),
    ],
  },
};

const WONDER_UPGRADES = Object.fromEntries(
  DEITY_IDS.map((deity) => {
    const id = wonderUpgradeId(deity);
    const kind = DEITY_KINDS[deity];
    const def: UpgradeDef = {
      id,
      label: DEITIES[deity].gift,
      description: `${DEITIES[deity].name}'s gift for the ${DEITIES[deity].wonder}: ${kind.gift}`,
      cost: kind.giftCost,
      requires: { deity, wonder: true },
      effects: kind.giftEffects,
      wonder: deity,
    };
    return [id, def];
  })
) as Record<WonderUpgradeId, UpgradeDef>;

/**
 * Devotion: endgame offerings once your deity's wonder stands. Each costs
 * Nectar (×nectarGrowth per level) and, for Rillwen, Loam and Sporrick, a
 * little of their own resource. A deity upgrade unlocks every 10 levels.
 */
export const DEVOTION = {
  maxLevel: 100,
  /** Each offering's Nectar is ×this the last. */
  nectarGrowth: 1.2,
  /** Each offering's deity resource is ×this the last. */
  resourceGrowth: 1.04,
  /** The first offering's Nectar: a quarter of the 12th species' price. */
  firstNectar: roundPrice(PLOTS[PLOT_IDS[11]].unlockCost / 4),
  /** Aurelia takes only Nectar, so twice as much of it. */
  sunNectarMult: 2,
  /** The first offering's own resource, for the other deities. */
  firstResource: {
    water: { water: 2_000 },
    earth: { fertilizer: 3_000 },
    fungi: { mushrooms: 1_000 },
  } satisfies Partial<Record<DeityId, Cost>>,
};

export const DEVOTION_LEVELS = [
  10, 20, 30, 40, 50, 60, 70, 80, 90, 100,
] as const;
export type DevotionLevel = (typeof DEVOTION_LEVELS)[number];

/** The Nectar part of the offering made at `level` (0 is the first). */
export const offeringNectarAt = (level: number) =>
  roundPrice(DEVOTION.firstNectar * DEVOTION.nectarGrowth ** level);

interface DevotionUpgrade {
  label: string;
  description: string;
  effects: Effect[];
}

const allJobs = (value: number) =>
  JOB_IDS.map((job) => mult(`job.${job}`, value));

export const DEVOTION_UPGRADES_BY_DEITY: Record<DeityId, DevotionUpgrade[]> = {
  sun: [
    {
      label: 'Sunbathing Lessons',
      description:
        'Aurelia teaches the butterflies to bask properly: garden income +25%.',
      effects: [mult('gardenIncome', 0.25)],
    },
    {
      label: 'Disco Ball of Noon',
      description:
        'A glittering sun-ball spins over the hillside: Nectar Gatherers +100%.',
      effects: [mult('job.crystalMiner', 1)],
    },
    {
      label: 'Sunscreen for Butterflies',
      description: 'Tiny bottles, tiny hats: garden income +40%.',
      effects: [mult('gardenIncome', 0.4)],
    },
    {
      label: 'Golden Hour (All Day)',
      description:
        'The light is perfect, permanently: clicks gather twice as much.',
      effects: [mult('clickPower', 1)],
    },
    {
      label: 'Solar Panels Made of Wings',
      description: 'Ethically sourced, gently flapping: garden income +60%.',
      effects: [mult('gardenIncome', 0.6)],
    },
    {
      label: 'Heliotrope Fan Club',
      description:
        'The flowers all turn to watch Aurelia, and so do the chrysalises: hatching +30%.',
      effects: [mult('hatchRate', 0.3)],
    },
    {
      label: 'A Second Sun (Small)',
      description: 'Pocket-sized, very warm: garden income +80%.',
      effects: [mult('gardenIncome', 0.8)],
    },
    {
      label: 'Moth Ball (Formal)',
      description: 'Black tie, white wings, everyone dances: every job +25%.',
      effects: allJobs(0.25),
    },
    {
      label: "Aurelia's Encore Tour",
      description: 'She plays every meadow twice: garden income +100%.',
      effects: [mult('gardenIncome', 1)],
    },
    {
      label: 'Solar Flare-Up',
      description:
        'Aurelia does a little twirl and the whole sky glows: garden income ×2, releases cost 25% less.',
      effects: [mult('gardenIncome', 1), mult('releaseCost', -0.25)],
    },
  ],
  water: [
    {
      label: 'Puddle-Jumping League',
      description:
        'Gnomes compete to splash every plant: plants drink 15% less.',
      effects: [mult('plantWaterUse', -0.15)],
    },
    {
      label: 'Heron Yoga',
      description:
        'One-legged stretches at dawn: Water Carriers +100%, hatching +15%.',
      effects: [mult('job.waterCarrier', 1), mult('hatchRate', 0.15)],
    },
    {
      label: 'Synchronized Splashing',
      description: 'Judges give it a 10: garden income +30%.',
      effects: [mult('gardenIncome', 0.3)],
    },
    {
      label: 'Rain Dance Recital',
      description: 'Mostly stomping, very effective: water storage doubled.',
      effects: [mult('cap.water', 1)],
    },
    {
      label: 'Duck Diplomacy',
      description:
        'The ducks agree to stop eating caterpillars: caterpillars spawn +30%.',
      effects: [mult('caterpillarSpawn', 0.3)],
    },
    {
      label: 'Rainbow Polishing Crew',
      description: 'Every rainbow, buffed to a shine: garden income +50%.',
      effects: [mult('gardenIncome', 0.5)],
    },
    {
      label: 'Pond Spa Membership',
      description: 'Cucumber slices for everyone: happiness +15.',
      effects: [add('happiness', 15)],
    },
    {
      label: 'The Great Splash',
      description:
        'Rillwen belly-flops into the pond: plants drink 15% less, garden income +40%.',
      effects: [mult('plantWaterUse', -0.15), mult('gardenIncome', 0.4)],
    },
    {
      label: 'Monsoon Mixtape',
      description: 'Track 1 is just rain. So is track 2: hatching +40%.',
      effects: [mult('hatchRate', 0.4)],
    },
    {
      label: "Rillwen's Bathtub of Plenty",
      description:
        'It never empties and nobody asks why: garden income ×2, plants drink 10% less.',
      effects: [mult('gardenIncome', 1), mult('plantWaterUse', -0.1)],
    },
  ],
  earth: [
    {
      label: 'Worm Choir',
      description:
        'The worms sing (badly) as the gnomes compost: Composters +50%.',
      effects: [mult('job.composter', 0.5)],
    },
    {
      label: 'Compost Poetry Slam',
      description:
        'Odes to rot inspire thrift: planting needs 15% less fertilizer.',
      effects: [mult('plantFertilizerCost', -0.15)],
    },
    {
      label: 'Beetle Ballet',
      description: 'Swan Lake, but crunchier: caterpillars spawn +25%.',
      effects: [mult('caterpillarSpawn', 0.25)],
    },
    {
      label: 'Root Massage Parlour',
      description: 'The plants have never been so relaxed: garden income +30%.',
      effects: [mult('gardenIncome', 0.3)],
    },
    {
      label: 'Mole Marching Band',
      description:
        'They dig as they drum: room for 20% more caterpillars per plant.',
      effects: [mult('caterpillarCapPerPlant', 0.2)],
    },
    {
      label: 'Seed Sommelier',
      description:
        '"Notes of soil, with a crunchy finish": seeds cost half as much.',
      effects: [mult('seedCost', -0.5)],
    },
    {
      label: 'Mud Spa Weekend',
      description:
        'Old Mother Loam hosts a mud bath: garden income +50%, caterpillars spawn +20%.',
      effects: [mult('gardenIncome', 0.5), mult('caterpillarSpawn', 0.2)],
    },
    {
      label: 'Underground Rave',
      description: 'The beat drops, so do the worms: every job +25%.',
      effects: allJobs(0.25),
    },
    {
      label: 'Earthquake (Gentle)',
      description:
        'Just a little shimmy to make room: fertilizer storage doubled.',
      effects: [mult('cap.fertilizer', 1)],
    },
    {
      label: "Old Mother Loam's Bedtime Story",
      description:
        'Everything in the garden sleeps soundly and grows: garden income ×2, room for 30% more caterpillars.',
      effects: [mult('gardenIncome', 1), mult('caterpillarCapPerPlant', 0.3)],
    },
  ],
  fungi: [
    {
      label: 'Mushroom Hat Parade',
      description:
        'Every gnome wears a toadstool on their head: happiness +10.',
      effects: [add('happiness', 10)],
    },
    {
      label: 'Spore Karaoke Night',
      description:
        'Sporrick sings until dawn: Foragers +100%, gnomes eat 15% less.',
      effects: [mult('job.forager', 1), mult('gnomeUpkeep', -0.15)],
    },
    {
      label: 'Fairy Ring Line Dancing',
      description: 'Step, step, spore: garden income +30%.',
      effects: [mult('gardenIncome', 0.3)],
    },
    {
      label: 'Truffle Treasure Hunt',
      description:
        'The gnomes find a cellar full of shelves: mushroom storage doubled.',
      effects: [mult('cap.mushrooms', 1)],
    },
    {
      label: 'Glow-in-the-Dark Disco',
      description:
        'Rare butterflies come to see the lights: rare sightings 30% sooner.',
      effects: [mult('sightingDelay', -0.3)],
    },
    {
      label: 'The Great Fungal Network',
      description: 'Everyone is connected now, somehow: every job +20%.',
      effects: allJobs(0.2),
    },
    {
      label: 'Slime Mold Speed Dating',
      description: 'Surprisingly romantic: hatching +30%.',
      effects: [mult('hatchRate', 0.3)],
    },
    {
      label: 'The Toadstool Throne Gets Polished',
      description:
        "It's so shiny everyone works harder: every job +25%, garden income +40%.",
      effects: [...allJobs(0.25), mult('gardenIncome', 0.4)],
    },
    {
      label: 'Spore Storm',
      description: 'Achoo! Everything blooms at once: garden income +60%.',
      effects: [mult('gardenIncome', 0.6)],
    },
    {
      label: "Sporrick's Infinite Buffet",
      description:
        'Nobody leaves hungry, ever again: garden income ×2, gnomes eat 30% less.',
      effects: [mult('gardenIncome', 1), mult('gnomeUpkeep', -0.3)],
    },
  ],
};

export const devotionUpgradeId = (
  deity: DeityId,
  level: DevotionLevel
): DevotionUpgradeId => `devotion.${deity}.${level}`;

export const DEVOTION_UPGRADE_IDS: DevotionUpgradeId[] = DEITY_IDS.flatMap(
  (deity) => DEVOTION_LEVELS.map((level) => devotionUpgradeId(deity, level))
);

/** Granted by offerings: see MAKE_OFFERING. */
const DEVOTION_UPGRADES = Object.fromEntries(
  DEITY_IDS.flatMap((deity) =>
    DEVOTION_LEVELS.map((level, i) => {
      const id = devotionUpgradeId(deity, level);
      const u = DEVOTION_UPGRADES_BY_DEITY[deity][i];
      const def: UpgradeDef = {
        id,
        label: u.label,
        description: u.description,
        // Granted on reaching the level, never bought.
        cost: {},
        requires: { deity, devotion: level },
        effects: u.effects,
        devotion: deity,
      };
      return [id, def];
    })
  )
) as Record<DevotionUpgradeId, UpgradeDef>;

const GATHER_UPGRADES = Object.fromEntries(
  GATHER_TOOLS.flatMap((tool) =>
    GATHER_TOOL_LEVELS.map(({ level, numeral, flat, sec, finds, plots }) => {
      const id = gatherUpgradeId(tool.base, level);
      const parts = [`+${flat} ${tool.unit} per click`];
      if (sec > 0) {
        parts.push(
          `plus ${sec} second${sec > 1 ? 's' : ''} of your ${tool.workers}' work`
        );
      }
      const finds_ =
        finds && CLICK_RAW[tool.resource]
          ? ' Raw goods turn up twice as often.'
          : '';
      const def: UpgradeDef = {
        id,
        label: `${tool.label}${numeral}`,
        description: `${parts.join(', ')}.${finds_}`,
        cost:
          level === 1
            ? { crystalis: 1_000, [tool.resource]: 50 }
            : {
                crystalis: PLOTS[PLOT_IDS[plots - 1]].unlockCost,
                [tool.raw]: GATHER_TOOL_GOODS[level],
              },
        requires:
          level === 1
            ? { plotsUnlocked: plots }
            : {
                upgrades: [
                  gatherUpgradeId(tool.base, (level - 1) as GatherToolLevel),
                  tool.discover,
                ],
                plotsUnlocked: plots,
              },
        effects: [
          add(`gather.${tool.resource}`, flat),
          ...(sec > 0 ? [add(`gatherSec.${tool.resource}`, sec)] : []),
          ...(finds && CLICK_RAW[tool.resource]
            ? [mult(`rawChance.${tool.resource}`, 1)]
            : []),
        ],
      };
      return [id, def];
    })
  )
) as Record<GatherUpgradeId, UpgradeDef>;

const BLEND_UPGRADES = Object.fromEntries(
  BLEND_LIST.map(({ flower, grade, plots, price, bonus }, i) => {
    const id = BLEND_UPGRADE_IDS[i];
    const def: UpgradeDef = {
      id,
      label: `${grade} ${flower} Nectar`.trim(),
      description: `Garden income +${Math.round(bonus * 100)}%.`,
      cost: { crystalis: price },
      requires: { plotsUnlocked: plots },
      effects: [mult('gardenIncome', bonus)],
      blend: { flower, grade },
    };
    return [id, def];
  })
) as Record<BlendUpgradeId, UpgradeDef>;

interface Craft {
  label: string;
  description: string;
  plots: number;
  cost: Cost;
  effects: Effect[];
}

export const CRAFTS: Record<CraftId, Craft> = {
  resinLanterns: {
    label: 'Resin Lanterns',
    description: 'A warm glow along the beds: garden income +3%.',
    plots: 8,
    cost: { geodes: 800, clay: 800 },
    effects: [mult('gardenIncome', 0.03)],
  },
  wormTea: {
    label: 'Worm Tea',
    description: 'Brewed for the host plants: caterpillars spawn 5% faster.',
    plots: 8,
    cost: { wormCastings: 800 },
    effects: [mult('caterpillarSpawn', 0.05)],
  },
  potSaucers: {
    label: 'Pot Saucers',
    description: 'They catch every drip: plants use 10% less water.',
    plots: 9,
    cost: { clayPots: 400 },
    effects: [mult('plantWaterUse', -0.1)],
  },
  amberWindows: {
    label: 'Amber Windows',
    description: 'Golden light for the chrysalises: hatching is 5% faster.',
    plots: 10,
    cost: { prisms: 700, clayPots: 500 },
    effects: [mult('hatchRate', 0.05)],
  },
  loamBeds: {
    label: 'Deep Loam Beds',
    description: 'Planting needs 8% less fertilizer.',
    plots: 11,
    cost: { richLoam: 900 },
    effects: [mult('plantFertilizerCost', -0.08)],
  },
  mudBricks: {
    label: 'Mud Brick Stoves',
    description: 'Every gnome home is snug: +5 happiness.',
    plots: 11,
    cost: { clay: 3_000 },
    effects: [add('happiness', 5)],
  },
  resinVarnish: {
    label: 'Resin Varnish',
    description: 'Tools that never wear out: every gnome job +5%.',
    plots: 12,
    cost: { geodes: 3_000, prisms: 1_200 },
    effects: JOB_IDS.map((job) => mult(`job.${job}`, 0.05)),
  },
  wormHotels: {
    label: 'Worm Hotels',
    description: 'The worms have never been happier: Composters +20%.',
    plots: 13,
    cost: { wormCastings: 4_000 },
    effects: [mult('job.composter', 0.2)],
  },
  claySluices: {
    label: 'Clay Sluices',
    description: 'The stream comes to the gnomes: Water Carriers +20%.',
    plots: 13,
    cost: { clay: 4_000 },
    effects: [mult('job.waterCarrier', 0.2)],
  },
  amberHives: {
    label: 'Amber Hives',
    description: 'The bees help out: Nectar Gatherers +25%.',
    plots: 14,
    cost: { prisms: 2_400 },
    effects: [mult('job.crystalMiner', 0.25)],
  },
  pottedNectary: {
    label: 'Potted Nectary',
    description: 'Blooms in every corner: garden income +4%.',
    plots: 14,
    cost: { clayPots: 2_400, richLoam: 1_500 },
    effects: [mult('gardenIncome', 0.04)],
  },
  loamCaps: {
    label: 'Mushroom Cellars',
    description: 'Dark, damp and delicious: Foragers +25%.',
    plots: 15,
    cost: { richLoam: 3_000 },
    effects: [mult('job.forager', 0.25)],
  },
  mosaicPaths: {
    label: 'Mosaic Paths',
    description: 'Winding ways through the flowers: garden income +5%.',
    plots: 16,
    cost: { clayPots: 4_000, prisms: 3_000 },
    effects: [mult('gardenIncome', 0.05)],
  },
  amberIncubator: {
    label: 'Amber Incubator',
    description: 'Warm as a summer afternoon: hatching is 8% faster.',
    plots: 17,
    cost: { prisms: 5_000, geodes: 9_000 },
    effects: [mult('hatchRate', 0.08)],
  },
  livingSoil: {
    label: 'Living Soil',
    description: 'Every handful is busy: caterpillars spawn 8% faster.',
    plots: 17,
    cost: { richLoam: 5_000, wormCastings: 9_000 },
    effects: [mult('caterpillarSpawn', 0.08)],
  },
  terracottaAqueduct: {
    label: 'Terra Cotta Aqueduct',
    description: 'Water to every bed: plants use 12% less.',
    plots: 18,
    cost: { clayPots: 6_500, clay: 13_000 },
    effects: [mult('plantWaterUse', -0.12)],
  },
  amberConservatory: {
    label: 'Amber Conservatory',
    description: 'Summer under glass, all year: garden income +6%.',
    plots: 19,
    cost: { prisms: 8_000, richLoam: 5_000 },
    effects: [mult('gardenIncome', 0.06)],
  },
  gnomeMosaic: {
    label: 'The Great Mosaic',
    description: 'The whole garden, in a million pieces: garden income +10%.',
    plots: 20,
    cost: {
      geodes: 20_000,
      wormCastings: 20_000,
      clay: 20_000,
      prisms: 10_000,
      richLoam: 10_000,
      clayPots: 10_000,
    },
    effects: [mult('gardenIncome', 0.1)],
  },
};

export const MASTERWORK = {
  plots: 12,
  /** The first level's refined goods; raw goods cost twice as much. */
  first: 1_500,
  growth: 1.6,
  gardenIncome: 0.01,
};

export const MASTERWORKS: Record<
  MasterworkId,
  { label: string; raw: ResourceId; refined: ResourceId }
> = {
  amberSundial: { label: 'Amber Sundial', raw: 'geodes', refined: 'prisms' },
  loamRosette: {
    label: 'Loam Rosette',
    raw: 'wormCastings',
    refined: 'richLoam',
  },
  potFountain: {
    label: 'Terra Cotta Fountain',
    raw: 'clay',
    refined: 'clayPots',
  },
};

const CRAFT_UPGRADES = Object.fromEntries<UpgradeDef>([
  ...CRAFT_IDS.map((craft): [string, UpgradeDef] => {
    const { label, description, plots, cost, effects } = CRAFTS[craft];
    const id = `craft.${craft}` as const;
    return [
      id,
      {
        id,
        label,
        description,
        cost,
        // Needs the workshops, so every material it asks for can be made.
        requires: {
          plotsUnlocked: plots,
          upgrades: ['gemCutting', 'soilMixing', 'pottery'],
        },
        effects,
        craft: true,
      },
    ];
  }),
  ...MASTERWORK_IDS.flatMap((work) =>
    Array.from({ length: MASTERWORK_LEVELS }, (_, i): [string, UpgradeDef] => {
      const { label, raw, refined } = MASTERWORKS[work];
      const id = masterworkUpgradeId(work, i + 1);
      const goods = roundPrice(MASTERWORK.first * MASTERWORK.growth ** i);
      return [
        id,
        {
          id,
          label: `${label}, level ${i + 1}`,
          description: `A little grander each time: garden income +${MASTERWORK.gardenIncome * 100}%.`,
          cost: { [refined]: goods, [raw]: goods * 2 },
          requires: {
            plotsUnlocked: MASTERWORK.plots,
            upgrades: [
              'gemCutting',
              'soilMixing',
              'pottery',
              ...(i > 0 ? [masterworkUpgradeId(work, i)] : []),
            ],
          },
          effects: [mult('gardenIncome', MASTERWORK.gardenIncome)],
          craft: true,
        },
      ];
    })
  ),
]) as Record<CraftUpgradeId, UpgradeDef>;

/**
 * A New Season: once every plot is open and your deity's wonder stands, you
 * can plant the garden again from nothing. It keeps your achievements, and
 * each season and each deity's reward lasts for good. Finishing with the same
 * deity again makes their reward grow.
 */
export const SEASON = {
  /** Garden income each season adds, on top of the last. */
  gardenIncome: 0.5,
  /** What finishing with the same deity again adds to their reward, as a
   *  share of what it gave the first time. */
  repeatShare: 0.5,
};

/**
 * A season reward's value after finishing `times` seasons with its deity.
 * Gains grow by the same step each time; savings take that step off what's
 * left, so nothing ever becomes free.
 */
const grown = (value: number, times: number): number =>
  value >= 0
    ? value * (1 + (times - 1) * SEASON.repeatShare)
    : (1 + value) * (1 + value * SEASON.repeatShare) ** (times - 1) - 1;
const percent = (value: number) => `${Math.round(Math.abs(value) * 100)}%`;

export interface SeasonReward {
  description: string;
  effects: Effect[];
}

const SEASON_REWARDS: Record<
  DeityId,
  (grow: (value: number) => number) => SeasonReward
> = {
  sun: (grow) => {
    const [income, gatherers] = [grow(0.5), grow(1)];
    return {
      description: `Garden income +${percent(income)}, Nectar Gatherers ×${1 + gatherers}.`,
      effects: [
        mult('gardenIncome', income),
        mult('job.crystalMiner', gatherers),
      ],
    };
  },
  water: (grow) => {
    const [water, hatch] = [grow(-0.25), grow(0.4)];
    return {
      description: `Plants use ${percent(water)} less water, hatching is ${percent(hatch)} faster.`,
      effects: [mult('plantWaterUse', water), mult('hatchRate', hatch)],
    };
  },
  earth: (grow) => {
    const [fertilizer, spawn] = [grow(-0.25), grow(0.4)];
    return {
      description: `Planting needs ${percent(fertilizer)} less fertilizer, caterpillars spawn ${percent(spawn)} faster.`,
      effects: [
        mult('plantFertilizerCost', fertilizer),
        mult('caterpillarSpawn', spawn),
      ],
    };
  },
  fungi: (grow) => {
    const [jobs, food] = [grow(0.4), grow(-0.25)];
    return {
      description: `Every gnome job +${percent(jobs)}, gnomes eat ${percent(food)} less.`,
      effects: [...allJobs(jobs), mult('gnomeUpkeep', food)],
    };
  },
};

/** What a deity leaves you with after `times` finished seasons with them. */
export const seasonReward = (deity: DeityId, times = 1): SeasonReward =>
  SEASON_REWARDS[deity]((value) => grown(value, times));

export const UPGRADES: Record<UpgradeId, UpgradeDef> = {
  ...CRAFT_UPGRADES,
  ...BLEND_UPGRADES,
  ...BASE_UPGRADES,
  ...DEVOTION_UPGRADES,
  ...GATHER_UPGRADES,
  ...TIERED_UPGRADES,
  ...MUSHROOM_UPGRADES,
  ...WONDER_UPGRADES,
  ...SPECIES_UPGRADES,
};

// ------------------------------------------------------------ achievements

export const MILESTONE_ACHIEVEMENT_IDS = [
  'firstSprout',
  'metamorphosis',
  'firstRelease',
  'allPlots',
  'clicker',
  'clickFiend',
  'firstGnome',
  'hamlet',
  'village',
  'prismatic',
  'swarm',
  'gardenOfWonders',
  'tycoon',
  'openForBusiness',
  'marketRegular',
  'town',
  'gnomeCity',
  'gnomeKingdom',
  'gnomeEmpire',
  'gardenInMotion',
  'skyFullOfWings',
  'thousandfold',
  'greenThumb',
  'jungle',
  'helpingHand',
  'wingUnfolder',
  'treeKeeper',
  'tirelessFingers',
  'merchantFriend',
  'roomToGrow',
  'asFarAsYouCanSee',
  'fullShelves',
  'handmade',
  'masterCrafter',
  'masterpiece',
  'devotedFriend',
  'chosenOne',
  'everyDeity',
  'pantheon',
  'eventful',
  'neverADullDay',
  'billionASecond',
  'trillionASecond',
  'newSeason',
  'fourSeasons',
] as const;
export type MilestoneAchievementId = (typeof MILESTONE_ACHIEVEMENT_IDS)[number];
export type AchievementId = string;

export type AchievementGroup =
  | 'milestones'
  | 'species'
  | 'hatched'
  | 'earned'
  | 'bands'
  | 'sightings'
  | 'mushrooms'
  | 'shrine';

export const ACHIEVEMENT_GROUPS: { id: AchievementGroup; label: string }[] = [
  { id: 'milestones', label: 'Milestones' },
  { id: 'species', label: 'Species' },
  { id: 'bands', label: 'Collections' },
  { id: 'hatched', label: 'Hatching' },
  { id: 'earned', label: CURRENCY_NAME },
  { id: 'sightings', label: 'Rare sightings' },
  { id: 'mushrooms', label: 'Mushrooms' },
  { id: 'shrine', label: 'Shrine' },
];

/** Generated achievements say what they check; milestones use code. */
export type AchievementTest =
  | { kind: 'released'; plot: PlotId; count: number }
  | { kind: 'hatched'; count: number }
  | { kind: 'earned'; count: number }
  | { kind: 'band'; band: BandId }
  | { kind: 'sightings'; count: number }
  | { kind: 'foraged'; count: number }
  | { kind: 'foragers'; count: number }
  | { kind: 'mushroomKinds'; count: number }
  | { kind: 'fullPantry' }
  | { kind: 'devoted' }
  | { kind: 'wonder'; deity: DeityId };

export interface AchievementDef {
  id: AchievementId;
  label: string;
  description: string;
  group: AchievementGroup;
  /** Garden income each earned achievement adds (Cookie Clicker's milk). */
  bonus: number;
  test?: AchievementTest;
}

export const ACHIEVEMENT_GARDEN_BONUS = 0.02;
export const MINOR_ACHIEVEMENT_BONUS = 0.01;

const milestone = (
  id: MilestoneAchievementId,
  label: string,
  description: string,
  bonus = ACHIEVEMENT_GARDEN_BONUS
): AchievementDef => ({
  id,
  label,
  description,
  group: 'milestones',
  bonus,
});

const MILESTONE_ACHIEVEMENTS: AchievementDef[] = [
  milestone('firstSprout', 'First Sprout', 'Plant your first seed.'),
  milestone('metamorphosis', 'Metamorphosis', 'Hatch your first butterfly.'),
  milestone(
    'firstRelease',
    'Kaleidoscope',
    'Release butterflies into the garden.'
  ),
  milestone('allPlots', 'Full Bloom', 'Unlock every plot.'),
  milestone('clicker', 'Clicker', 'Click 100 times.'),
  milestone('clickFiend', 'Click Fiend', 'Click 1,000 times.'),
  milestone('firstGnome', 'Neighbours', 'Hire your first gnome.'),
  milestone('hamlet', 'Hamlet', 'Reach 5 gnomes.'),
  milestone('village', 'Village', 'Reach 15 gnomes.'),
  milestone('prismatic', 'Set in Amber', 'Polish your first Amber.'),
  milestone('swarm', 'Swarm', 'Hatch 1,000 butterflies.'),
  milestone(
    'gardenOfWonders',
    'Garden of Wonders',
    'Have 25 butterfly groups in the garden.'
  ),
  milestone('tycoon', 'Tycoon', `Earn 100,000 ${CURRENCY_NAME} in total.`),
  milestone('openForBusiness', 'Open for Business', 'Make your first trade.'),
  milestone('marketRegular', 'Market Regular', 'Make 100 trades.'),
  // Later ones are many, so each is worth the smaller bonus.
  ...(
    [
      ['town', 'Town', 'Reach 40 gnomes.'],
      ['gnomeCity', 'Gnome City', 'Reach 100 gnomes.'],
      ['gnomeKingdom', 'Gnome Kingdom', 'Reach 150 gnomes.'],
      ['gnomeEmpire', 'Gnome Empire', 'Reach 200 gnomes.'],
      [
        'gardenInMotion',
        'Garden in Motion',
        'Have 100 butterfly groups in the garden.',
      ],
      [
        'skyFullOfWings',
        'Sky Full of Wings',
        'Have 500 butterfly groups in the garden.',
      ],
      [
        'thousandfold',
        'Thousandfold',
        'Have 1,000 butterfly groups in the garden.',
      ],
      ['greenThumb', 'Green Thumb', 'Have 250 plants growing at once.'],
      ['jungle', 'Jungle', 'Have 1,000 plants growing at once.'],
      ['helpingHand', 'Helping Hand', 'Open 25 ready chrysalises.'],
      ['wingUnfolder', 'Wing Unfolder', 'Open 500 ready chrysalises.'],
      ['treeKeeper', 'Keeper of the Tree', 'Open 5,000 ready chrysalises.'],
      ['tirelessFingers', 'Tireless Fingers', 'Click 10,000 times.'],
      ['merchantFriend', 'Merchant Friend', 'Make 500 trades.'],
      ['roomToGrow', 'Room to Grow', 'Expand the garden 4 times.'],
      [
        'asFarAsYouCanSee',
        'As Far as You Can See',
        'Expand the garden 8 times.',
      ],
      [
        'fullShelves',
        'Not an Inch to Spare',
        'Fill the stores of all six materials at once.',
      ],
      ['handmade', 'Handmade', 'Finish a garden craft.'],
      ['masterCrafter', 'Master Crafter', 'Finish every one-off garden craft.'],
      ['masterpiece', 'Masterpiece', 'Take any masterwork to level 10.'],
      ['devotedFriend', 'Devoted Friend', 'Reach devotion 50.'],
      ['chosenOne', 'Chosen One', 'Reach devotion 100.'],
      [
        'everyDeity',
        'Friend of Every Deity',
        'Follow all four deities, one after another.',
      ],
      ['pantheon', 'Pantheon', "Finish all four deities' wonders."],
      ['eventful', 'Eventful', 'See 100 events.'],
      ['neverADullDay', 'Never a Dull Day', 'See 1,000 events.'],
      [
        'billionASecond',
        'A Billion a Second',
        'Garden income of 1 billion a second.',
      ],
      [
        'trillionASecond',
        'A Trillion a Second',
        'Garden income of 1 trillion a second.',
      ],
      [
        'newSeason',
        'A New Season',
        'Start your garden again with a New Season.',
      ],
      ['fourSeasons', 'Four Seasons', "Earn all four deities' season rewards."],
    ] as const
  ).map(([id, label, description]) =>
    milestone(id, label, description, MINOR_ACHIEVEMENT_BONUS)
  ),
];

const minor = (
  id: string,
  label: string,
  description: string,
  group: AchievementGroup,
  test: AchievementTest
): AchievementDef => ({
  id,
  label,
  description,
  group,
  bonus: MINOR_ACHIEVEMENT_BONUS,
  test,
});

const RELEASE_TIERS = [
  { count: 1, suffix: 'Spotted' },
  { count: 25, suffix: 'Colony' },
  { count: 100, suffix: 'Sanctuary' },
];

const HATCH_TIERS: [number, string][] = [
  [1e4, 'Cloud of Wings'],
  [1e5, 'Living River'],
  [1e6, 'Migration'],
  [1e7, 'Roost Trees'],
  [1e8, 'Painted Sky'],
  [1e9, 'Continental Flight'],
  [1e10, 'Wingstorm'],
  [1e11, 'Billion Wingbeats'],
  [1e12, 'Trillion Wings'],
];

const EARN_TIERS: [number, string][] = [
  [1e6, 'Nectar Baron'],
  [1e9, 'Honey Magnate'],
  [1e12, 'Golden Hive'],
  [1e15, 'Sugar Mogul'],
  [1e18, 'Nectar Empire'],
  [1e21, 'River of Gold'],
];

const SIGHTING_TIERS: [number, string][] = [
  [1, 'Lucky Glimpse'],
  [7, 'Sharp Eyes'],
  [27, 'Field Naturalist'],
  [77, 'Butterfly Whisperer'],
  [777, 'Living Legend'],
];

const GENERATED_ACHIEVEMENTS: AchievementDef[] = [
  ...PLOT_IDS.flatMap((plot) =>
    RELEASE_TIERS.map(({ count, suffix }) =>
      minor(
        `released.${plot}.${count}`,
        `${PLOTS[plot].butterfly} ${suffix}`,
        count === 1
          ? `Release a group of ${PLOTS[plot].butterfly} butterflies.`
          : `Release ${count} groups of ${PLOTS[plot].butterfly} butterflies.`,
        'species',
        { kind: 'released', plot, count }
      )
    )
  ),
  ...BANDS.map((band) =>
    minor(
      `band.${band.id}`,
      `${band.label} Collection`,
      `Unlock every ${band.label.toLowerCase()} species.`,
      'bands',
      { kind: 'band', band: band.id }
    )
  ),
  ...HATCH_TIERS.map(([count, label]) =>
    minor(
      `hatched.${count}`,
      label,
      `Hatch ${count.toLocaleString('en-US')} butterflies.`,
      'hatched',
      { kind: 'hatched', count }
    )
  ),
  ...EARN_TIERS.map(([count, label]) =>
    minor(
      `earned.${count}`,
      label,
      `Earn ${count.toLocaleString('en-US')} ${CURRENCY_NAME} in total.`,
      'earned',
      { kind: 'earned', count }
    )
  ),
  ...SIGHTING_TIERS.map(([count, label]) =>
    minor(
      `sightings.${count}`,
      label,
      count === 1 ? 'Click a rare sighting.' : `Click ${count} rare sightings.`,
      'sightings',
      { kind: 'sightings', count }
    )
  ),
  minor(
    'mushrooms.forager',
    'First Forager',
    'Send a gnome out foraging.',
    'mushrooms',
    { kind: 'foragers', count: 1 }
  ),
  minor(
    'mushrooms.fullPantry',
    'Full Pantry',
    'Fill your mushroom storage.',
    'mushrooms',
    { kind: 'fullPantry' }
  ),
  ...(
    [
      [1_000, 'Basketful'],
      [100_000, 'Fungal Feast'],
    ] as const
  ).map(([count, label]) =>
    minor(
      `mushrooms.foraged.${count}`,
      label,
      `Gather ${count.toLocaleString('en-US')} Mushrooms in total.`,
      'mushrooms',
      { kind: 'foraged', count }
    )
  ),
  minor(
    'mushrooms.allKinds',
    'Mycologist',
    `Grow all ${MUSHROOM_IDS.length} kinds of mushroom.`,
    'mushrooms',
    { kind: 'mushroomKinds', count: MUSHROOM_IDS.length }
  ),
  minor('shrine.devoted', 'Devoted', 'Choose a deity to follow.', 'shrine', {
    kind: 'devoted',
  }),
  ...DEITY_IDS.map((deity) =>
    minor(
      `shrine.wonder.${deity}`,
      DEITIES[deity].wonder,
      `Finish the ${DEITIES[deity].wonder} for ${DEITIES[deity].name}.`,
      'shrine',
      { kind: 'wonder', deity }
    )
  ),
];

export const ACHIEVEMENTS: Record<AchievementId, AchievementDef> =
  Object.fromEntries(
    [...MILESTONE_ACHIEVEMENTS, ...GENERATED_ACHIEVEMENTS].map((a) => [a.id, a])
  );

export const ACHIEVEMENT_IDS: AchievementId[] = Object.keys(ACHIEVEMENTS);

// ---------------------------------------------------------- rare sightings

/** A shimmering butterfly worth clicking, anywhere on the screen. */
export const SIGHTING = {
  /** Where on the screen it can appear, as shares of width and height. */
  area: { x: [0.06, 0.94], y: [0.12, 0.88] },
  minDelaySec: 180,
  maxDelaySec: 480,
  durationSec: 13,
  luckyBankShare: 0.15,
  luckyIncomeSec: 900,
  /** Lucky Find is never worth less than this many clicks. */
  luckyMinClicks: 30,
};

export const SIGHTING_OUTCOMES = [
  { id: 'luckyFind', label: 'Lucky Find', weight: 50 },
  { id: 'massEmergence', label: 'Mass Emergence', weight: 35 },
  { id: 'kaleidoscopeBurst', label: 'Kaleidoscope Burst', weight: 15 },
] as const;
export type SightingOutcome = (typeof SIGHTING_OUTCOMES)[number]['id'];

/** Chrysalises: ready ones to click, and overwintering while you're away. */
export const CHRYSALIS = {
  /** A plot with chrysalises gets one more ready to open this often. */
  readySec: 45,
  /** Ready ones wait on the tree, up to this many a plot. */
  maxReady: 3,
  /**
   * Clicking it brings bonus butterflies, this share of the plot's
   * chrysalises. They're extra: nothing is used up, so clicking always pays.
   */
  clickShare: 0.2,
  /** It also pays this many seconds of garden income. */
  clickBonusSec: 5,
  /**
   * Away at least this long, chrysalises overwinter: they wait, then all
   * open together when you return and set off Mass Emergence.
   */
  overwinterSec: 600,
};

/** The golden chrysalis: one at a time, ripening over most of a day. */
export const GOLDEN = {
  /** Real seconds it takes to ripen, all of them counted while you're away. */
  ripeSec: 20 * 60 * 60,
  /** Each golden level adds this much income and growth to its species. */
  levelBonus: 0.1,
  /** Gold dust one leaves, and what levelling a species you pick costs. */
  dustEach: 1,
  dustPerLevel: 5,
  /** From this level a golden butterfly visits the plot now and then... */
  visitLevel: 5,
  /** ...and from this one the plot's sign has a gold edge. */
  edgeLevel: 10,
};

export const BUFF_IDS = [
  'massEmergence',
  'kaleidoscopeBurst',
  'milkweedFloss',
] as const;
export type BuffId = (typeof BUFF_IDS)[number];

export interface BuffDef {
  id: BuffId;
  label: string;
  description: string;
  durationSec: number;
  effects: Effect[];
}

export const BUFFS: Record<BuffId, BuffDef> = {
  massEmergence: {
    id: 'massEmergence',
    label: 'Mass Emergence',
    description: 'Garden income ×7',
    durationSec: 77,
    effects: [mult('gardenIncome', 6)],
  },
  kaleidoscopeBurst: {
    id: 'kaleidoscopeBurst',
    label: 'Kaleidoscope Burst',
    description: 'Click power ×777',
    durationSec: 13,
    effects: [mult('clickPower', 776)],
  },
  /** A gift from the Monarch's journey. */
  milkweedFloss: {
    id: 'milkweedFloss',
    label: 'Milkweed floss',
    description: 'Hatching +50%',
    durationSec: 3_600,
    effects: [mult('caterpillarSpawn', 0.5), mult('hatchRate', 0.5)],
  },
};

// ------------------------------------------------------------------ events

// ------------------------------------------------------------------ market

/** Everything the Trading Post buys and sells: every resource but Nectar. */
export const TRADE_GOODS = RESOURCE_IDS.filter(
  (id): id is Exclude<ResourceId, 'crystalis'> => id !== 'crystalis'
);
export type TradeGood = Exclude<ResourceId, 'crystalis'>;

/**
 * Market tuning. A good's usual buy price is the Nectar you'd earn while
 * your gnomes make one unit, times `premium`: your Nectar income ÷ how fast
 * you make the good (at least minRate a second). Buying saves the wait.
 * Selling pays a share of that, out of the trader's purse, so selling can
 * never out-earn the garden.
 */
export const MARKET = {
  /** Buy price as a multiple of the time-to-produce value. */
  premium: 0.5,
  /** Goods you make slower than this are priced as if made at this rate. */
  minRate: 1,
  /** Selling pays this share of the buy price, so trading can't loop. */
  sellShare: 0.4,
  /** During a Festival, selling pays this share instead. */
  festivalSellShare: 0.6,
  /** Prices drift up to ±drift around their usual level... */
  drift: 0.3,
  /** ...by at most this much each time they change... */
  driftStep: 0.15,
  /** ...every this many seconds. */
  shiftSec: 600,
  /** The trader's purse holds this many seconds of your Nectar income... */
  purseSec: 120,
  /** The trader carries this share of your storage cap of each good... */
  stockShare: 0.5,
  /** ...and restocks from empty over this many seconds. */
  restockSec: 300,
  /** The purse takes this long to refill. */
  purseRestockSec: 600,
  /**
   * Each time prices change the trader also posts an order: about `sec`
   * seconds of what you make of one good (at least `min`, at most
   * `capShare` of your storage), for `rewardSec` seconds of Nectar income.
   */
  order: { sec: 120, min: 20, capShare: 0.5, rewardSec: 180 },
  /** Events that move one good's price: Rainstorm water, wasp-hit pantry. */
  eventPrices: {
    rainstorm: { water: 0.5 },
    waspRaid: { mushrooms: 1.5 },
  } as Partial<Record<string, Partial<Record<TradeGood, number>>>>,
};

export const EVENT_IDS = [
  'aphids',
  'rainstorm',
  'waspRaid',
  'festival',
  'crystalVein',
  'leafFall',
  'mushroomFlush',
  'magpie',
  'songbird',
  'fairyGift',
  'fairyDust',
  'fairyBloom',
  // One for each deity, only while you follow them.
  'goldenNoon',
  'risingSpring',
  'turningSoil',
  'midnightFeast',
] as const;
export type EventId = (typeof EVENT_IDS)[number];

export interface EventDef {
  id: EventId;
  label: string;
  weight: number;
  cooldownSec: number;
  /** Timed events add these effects while active. */
  durationSec?: number;
  effects?: Effect[];
  /** Blessings land on one plot, and add these while active. */
  plotEffects?: (plot: PlotId) => Effect[];
  /** Only happens while you follow this deity. */
  deity?: DeityId;
  /** What a blessing does, for the plot's badge. */
  blessing?: string;
  /** The same in a sentence, for when you point at the fairy or deity. */
  blessingHint?: string;
}

export const EVENT_ROLL = {
  /** Seconds between rolls. */
  intervalSec: 60,
  /** Chance an eligible event fires on each roll. */
  chance: 0.4,
  /** Events only start after this much play time. */
  graceSec: 180,
};

export const EVENTS: Record<EventId, EventDef> = {
  aphids: { id: 'aphids', label: 'Aphids', weight: 1, cooldownSec: 900 },
  rainstorm: {
    id: 'rainstorm',
    label: 'Rainstorm',
    weight: 3,
    cooldownSec: 240,
  },
  waspRaid: {
    id: 'waspRaid',
    label: 'Wasp raid',
    weight: 1,
    cooldownSec: 1200,
  },
  festival: {
    id: 'festival',
    label: 'Butterfly festival',
    weight: 1,
    cooldownSec: 600,
    durationSec: 60,
    effects: [mult('gardenIncome', 0.5)],
  },
  crystalVein: {
    id: 'crystalVein',
    label: 'Nectar flow',
    weight: 2,
    cooldownSec: 300,
  },
  leafFall: {
    id: 'leafFall',
    label: 'Leaf fall',
    weight: 2,
    cooldownSec: 300,
  },
  mushroomFlush: {
    id: 'mushroomFlush',
    label: 'Mushroom flush',
    weight: 1,
    cooldownSec: 300,
  },
  magpie: {
    id: 'magpie',
    label: "Magpie's gift",
    weight: 1,
    cooldownSec: 300,
  },
  songbird: {
    id: 'songbird',
    label: 'Songbird',
    weight: 1,
    cooldownSec: 600,
  },
  fairyGift: {
    id: 'fairyGift',
    label: 'Fairy gift',
    weight: 1,
    cooldownSec: 600,
  },
  fairyDust: {
    id: 'fairyDust',
    label: 'Fairy dust',
    weight: 1,
    cooldownSec: 900,
    durationSec: 180,
    blessing: 'Hatching ×3',
    blessingHint: 'This plot hatches butterflies 3 times as fast.',
    plotEffects: (plot) => [mult(`growth.${plot}`, 2)],
  },
  fairyBloom: {
    id: 'fairyBloom',
    label: 'Fairy bloom',
    weight: 1,
    cooldownSec: 900,
    durationSec: 180,
    blessing: 'Income ×3',
    blessingHint: "This plot's butterflies earn 3 times the Nectar.",
    plotEffects: (plot) => [mult(`income.${plot}`, 2)],
  },
  goldenNoon: {
    id: 'goldenNoon',
    label: 'Golden Noon',
    deity: 'sun',
    weight: 2,
    cooldownSec: 900,
    durationSec: 60,
    blessingHint: 'Garden income doubles for a minute. By day only.',
    effects: [mult('gardenIncome', 1)],
  },
  risingSpring: {
    id: 'risingSpring',
    label: 'Rising Spring',
    deity: 'water',
    weight: 2,
    cooldownSec: 900,
    durationSec: 180,
    blessingHint:
      'Your water store fills up, and plants drink half as much for 3 minutes.',
    effects: [mult('plantWaterUse', -0.5)],
  },
  turningSoil: {
    id: 'turningSoil',
    label: 'Turning Soil',
    deity: 'earth',
    weight: 2,
    cooldownSec: 900,
    durationSec: 180,
    blessingHint:
      'A heap of fertilizer, and caterpillars appear twice as fast for 3 minutes.',
    effects: [mult('caterpillarSpawn', 1)],
  },
  midnightFeast: {
    id: 'midnightFeast',
    label: 'Midnight Feast',
    deity: 'fungi',
    weight: 2,
    cooldownSec: 900,
    durationSec: 120,
    blessingHint:
      'A pile of mushrooms, and every gnome but the Foragers works 50% faster for 2 minutes. Likelier at night.',
    // Not Foragers: a short boost would make it look as if you need fewer,
    // and the gnomes would go hungry once it ends.
    effects: JOB_IDS.filter(
      (id) => !['forager', 'gardener', 'guardian'].includes(id)
    ).map((id) => mult(`job.${id}`, 0.5)),
  },
};

/** The event a deity brings. */
export const deityEvent = (deity: DeityId): EventId =>
  EVENT_IDS.find((id) => EVENTS[id].deity === deity)!;

export const EVENT_TUNING = {
  /** Aphids hit this many planted plots and kill this share of their plants. */
  aphidPlots: 2,
  aphidPlantLoss: 0.3,
  /** Gardeners per planted plot for the most protection. */
  gardenersPerPlot: 1,
  /**
   * Rainstorms and other windfalls bring the most of: a flat minimum, this
   * many seconds of what you make, and this share of your storage.
   */
  windfallMin: {
    water: 200,
    fertilizer: 200,
    mushrooms: 60,
    raw: 15,
  },
  windfallSec: 180,
  windfallCapShare: 0.1,
  /** A songbird plants this share of a plot's plants again, at least one. */
  songbirdPlants: 0.05,
  /** A fairy gift: a release's worth of butterflies, or this much hatching. */
  fairyGiftSec: 120,
  /** Wasps kill this share of caterpillars and eat this share of butterflies. */
  waspCaterpillarLoss: 0.6,
  waspButterflyLoss: 0.3,
  /** Guardians per planted plot for the most protection. */
  guardiansPerPlot: 0.5,
  /** Defenders never stop more than this share of a raid. */
  maxProtection: 0.9,
  /** At full cover, defenders turn away this share of raids before they land. */
  maxRepel: 0.5,
  /** Loam and Sporrick bring this many windfalls at once. */
  deityWindfalls: 2,
  crystalVeinSeconds: 30,
  crystalVeinMinimum: 50,
};

// ----------------------------------------------------------- day and night

/** In the order they come round. */
export const DAY_PHASES = ['day', 'dusk', 'night', 'dawn'] as const;
export type DayPhase = (typeof DAY_PHASES)[number];

export interface DayPhaseDef {
  label: string;
  seconds: number;
  effects: Effect[];
  /** Events more or less likely than usual now; 0 never happen. */
  events?: Partial<Record<EventId, number>>;
  /** What's different, for the player. */
  notes: string[];
}

export const DAY_NIGHT: Record<DayPhase, DayPhaseDef> = {
  day: {
    label: 'Day',
    seconds: 420,
    effects: [mult('gardenIncome', 0.1)],
    notes: [
      'Butterflies are busy: garden income +10%',
      'Songbirds and wasps are about',
    ],
  },
  dusk: {
    label: 'Dusk',
    seconds: 30,
    effects: [],
    notes: ['Butterflies are settling down for the night'],
  },
  night: {
    label: 'Night',
    seconds: 240,
    effects: [
      mult('gardenIncome', -0.1),
      mult('emergeRate', 0.15),
      mult('plantWaterUse', -0.25),
      mult('job.forager', 0.25),
    ],
    events: {
      waspRaid: 0,
      songbird: 0,
      fairyGift: 3,
      fairyDust: 3,
      fairyBloom: 3,
      goldenNoon: 0,
      midnightFeast: 3,
    },
    notes: [
      'Most butterflies rest: garden income −10%',
      'Chrysalises hatch 15% faster',
      'Dew falls: plants drink 25% less',
      'Foragers find 25% more',
      'Fairies visit more often, and wasps sleep',
    ],
  },
  dawn: {
    label: 'Dawn',
    seconds: 30,
    effects: [],
    notes: ['Butterflies are waking up'],
  },
};

// -------------------------------------------------------------------- misc

export const TIMING = {
  tickMs: 250,
  autosaveMs: 10_000,
  /** Largest single step `advance` takes; longer spans are split. */
  maxStepSec: 1,
  maxOfflineSec: 8 * 60 * 60,
  /** Offline gaps shorter than this aren't reported. */
  minOfflineReportSec: 60,
};

export const LOG_LIMIT = 30;
