// All game data and tuning numbers live here. Adding a resource, plot,
// building, job, upgrade, event or achievement should only need a new entry.

// ---------------------------------------------------------------- resources

export const RESOURCE_IDS = [
  'crystalis',
  'fertilizer',
  'water',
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
export type BaseResourceId = 'crystalis' | 'fertilizer' | 'water';
export const BASE_RESOURCE_IDS: BaseResourceId[] = [
  'crystalis',
  'fertilizer',
  'water',
];

export type Cost = Partial<Record<ResourceId, number>>;

export interface ResourceDef {
  id: ResourceId;
  label: string;
  icon: string;
  kind: 'base' | 'raw' | 'refined';
  baseCap: number;
  /** Raw and refined goods stay hidden until this upgrade is owned. */
  discoveredBy?: UpgradeId;
}

export const CURRENCY_NAME = 'Crystalis';

export const RESOURCES: Record<ResourceId, ResourceDef> = {
  crystalis: {
    id: 'crystalis',
    label: CURRENCY_NAME,
    icon: '🔮',
    kind: 'base',
    baseCap: 1000,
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
  geodes: {
    id: 'geodes',
    label: 'Geodes',
    icon: '🪨',
    kind: 'raw',
    baseCap: 200,
    discoveredBy: 'geodeSifting',
  },
  wormCastings: {
    id: 'wormCastings',
    label: 'Worm Castings',
    icon: '🪱',
    kind: 'raw',
    baseCap: 200,
    discoveredBy: 'wormFarming',
  },
  clay: {
    id: 'clay',
    label: 'Clay',
    icon: '🟤',
    kind: 'raw',
    baseCap: 200,
    discoveredBy: 'riverbankDigging',
  },
  prisms: {
    id: 'prisms',
    label: 'Prisms',
    icon: '💎',
    kind: 'refined',
    baseCap: 100,
    discoveredBy: 'geodeSifting',
  },
  richLoam: {
    id: 'richLoam',
    label: 'Rich Loam',
    icon: '🟫',
    kind: 'refined',
    baseCap: 100,
    discoveredBy: 'wormFarming',
  },
  clayPots: {
    id: 'clayPots',
    label: 'Clay Pots',
    icon: '🏺',
    kind: 'refined',
    baseCap: 100,
    discoveredBy: 'riverbankDigging',
  },
};

export const STARTING_RESOURCES: Record<ResourceId, number> = {
  crystalis: 0,
  fertilizer: 0,
  water: 100,
  geodes: 0,
  wormCastings: 0,
  clay: 0,
  prisms: 0,
  richLoam: 0,
  clayPots: 0,
};

// -------------------------------------------------------------------- plots

export const PLOT_IDS = [
  'cabbage',
  'fennel',
  'milkweed',
  'cottonwood',
] as const;
export type PlotId = (typeof PLOT_IDS)[number];

export interface PlotDef {
  id: PlotId;
  order: number;
  butterfly: string;
  unlockCost: number;
  seedCost: number;
  /** Fertilizer for the first plant; each later plant costs ×COST_GROWTH. */
  plantFertilizerBase: number;
  /** Butterflies for the first release; release k costs base × (k+1)². */
  releaseBase: number;
  /** Crystalis per second for each butterfly group in the garden. */
  incomePerKaleidoscope: number;
}

const PLOT_PRICE_BASE = 30;
const PLOT_PRICE_GROWTH = 5;
const SEED_PRICE_BASE = 9;
const INCOME_BASE = 2;
const INCOME_GROWTH = 4;

const BUTTERFLY_NAMES: Record<PlotId, string> = {
  cabbage: 'Cabbage White',
  fennel: 'Black Swallowtail',
  milkweed: 'Monarch',
  cottonwood: 'Red Spotted Purple',
};

export const PLOTS: Record<PlotId, PlotDef> = Object.fromEntries(
  PLOT_IDS.map((id, i) => {
    const tier = PLOT_PRICE_GROWTH ** i;
    const unlockCost = PLOT_PRICE_BASE * tier;
    return [
      id,
      {
        id,
        order: i + 1,
        butterfly: BUTTERFLY_NAMES[id],
        unlockCost,
        seedCost: SEED_PRICE_BASE * tier,
        plantFertilizerBase: unlockCost / 2,
        releaseBase: unlockCost / 2,
        incomePerKaleidoscope: INCOME_BASE * INCOME_GROWTH ** i,
      },
    ];
  })
) as Record<PlotId, PlotDef>;

// ------------------------------------------------------------------ growth

/** Cookie Clicker-style price growth for anything bought repeatedly. */
export const COST_GROWTH = 1.15;

export const GROWTH = {
  /** Caterpillars per plant per second. */
  caterpillarSpawnPerPlant: 0.5,
  caterpillarCapPerPlant: 10,
  /** Fraction of caterpillars that become butterflies per second. */
  hatchRate: 0.02,
  /** Water each plant drinks per second. */
  plantWaterUse: 0.02,
  /** ± random variation applied to caterpillar spawning each tick. */
  jitter: 0.1,
};

/** Clicking "Mine Crystalis" gives clickFlat + clickPctOfIncome × income/s. */
export const CLICK = { flat: 1, pctOfIncome: 0.05 };

// ------------------------------------------------------------------ gnomes

export const GNOMES = { hireBaseCost: 100 };

export const HAPPINESS = {
  base: 60,
  perKaleidoscope: 2,
  maxGardenBonus: 30,
  /** Lost when every gnome is unemployed; scales with the unemployed share. */
  unemploymentPenalty: 20,
  minMult: 0.5,
  maxMult: 1.25,
};

// FUTURE: gnome upkeep (CivClicker-style "citizens eat food").
// Each gnome would consume `perGnomePerSec` of `resource` ('water' or a new
// 'mushrooms' resource gathered by a Forager job) every second. When the
// resource hits 0: happiness falls, then after `graceSec` unemployed gnomes
// leave first, then workers. Disabled while `enabled` is false; the hook in
// tick.ts (`applyGnomeUpkeep`) is a no-op until then.
export const GNOME_UPKEEP = {
  enabled: false,
  resource: 'water' as 'water' | 'mushrooms',
  perGnomePerSec: 0.1,
  graceSec: 30,
};

export const SETTLEMENT_TITLES: { minPopulation: number; title: string }[] = [
  { minPopulation: 0, title: 'Empty Glade' },
  { minPopulation: 1, title: 'Gnome Camp' },
  { minPopulation: 5, title: 'Hamlet' },
  { minPopulation: 15, title: 'Village' },
  { minPopulation: 40, title: 'Town' },
  { minPopulation: 100, title: 'Gnome City' },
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
  | 'happiness'
  | `cap.${ResourceId}`
  | `job.${JobId}`;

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
}

// -------------------------------------------------------------------- jobs

export const JOB_IDS = [
  'waterCarrier',
  'composter',
  'crystalMiner',
  'gardener',
  'guardian',
  'gemCutter',
  'soilMixer',
  'potter',
] as const;
export type JobId = (typeof JOB_IDS)[number];

export interface JobDef {
  id: JobId;
  label: string;
  description: string;
  requires: Requirement;
  /** Base resource gathered per worker per second. */
  produces?: { resource: BaseResourceId; rate: number };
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
const RAW_DROP_CHANCE = 0.05;
const REFINE_RATE = 0.1;
const REFINE_RATIO = 2;

export const JOBS: Record<JobId, JobDef> = {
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
    label: 'Crystal Miner',
    description: 'Digs Crystalis from the hillside.',
    requires: VILLAGE,
    produces: { resource: 'crystalis', rate: 0.5 },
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
      'Tends the plots: +5% caterpillar spawning each, and fends off aphids.',
    requires: VILLAGE,
    perWorkerEffect: { target: 'caterpillarSpawn', op: 'mult', value: 0.05 },
  },
  guardian: {
    id: 'guardian',
    label: 'Guardian',
    description: 'Watches for wasps. Each one shrinks wasp raids by 10%.',
    requires: { upgrades: ['waspWatch'] },
  },
  gemCutter: {
    id: 'gemCutter',
    label: 'Gem Cutter',
    description: 'Cuts Geodes into Prisms at the Gem Workshop.',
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
    description: 'Fires Clay into Clay Pots at the Pottery Kiln.',
    requires: { buildings: { potteryKiln: 1 } },
    building: 'potteryKiln',
    refines: {
      from: 'clay',
      to: 'clayPots',
      rate: REFINE_RATE,
      ratio: REFINE_RATIO,
    },
  },
};

// --------------------------------------------------------------- buildings

export const BUILDING_IDS = [
  'leafTent',
  'gnomeHut',
  'toadstoolCottage',
  'burrowHouse',
  'crystalVault',
  'compostBin',
  'waterTrough',
  'rainBarrel',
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
  category: 'housing' | 'storage' | 'workshop';
  baseCost: Cost;
  requires: Requirement;
  housing?: number;
  storage?: Partial<Record<ResourceId, number>>;
  workerSlots?: number;
}

export const BUILDINGS: Record<BuildingId, BuildingDef> = {
  leafTent: {
    id: 'leafTent',
    label: 'Leaf Tent',
    description: 'Houses 2 gnomes.',
    category: 'housing',
    baseCost: { crystalis: 50 },
    requires: VILLAGE,
    housing: 2,
  },
  gnomeHut: {
    id: 'gnomeHut',
    label: 'Gnome Hut',
    description: 'Houses 3 gnomes.',
    category: 'housing',
    baseCost: { crystalis: 200 },
    requires: VILLAGE,
    housing: 3,
  },
  toadstoolCottage: {
    id: 'toadstoolCottage',
    label: 'Toadstool Cottage',
    description: 'Houses 6 gnomes.',
    category: 'housing',
    baseCost: { crystalis: 600, clayPots: 10, richLoam: 10 },
    requires: { upgrades: ['wormFarming', 'riverbankDigging'] },
    housing: 6,
  },
  burrowHouse: {
    id: 'burrowHouse',
    label: 'Burrow House',
    description: 'Houses 12 gnomes.',
    category: 'housing',
    baseCost: { crystalis: 900, prisms: 10, clayPots: 20 },
    requires: { upgrades: ['geodeSifting', 'riverbankDigging'] },
    housing: 12,
  },
  crystalVault: {
    id: 'crystalVault',
    label: 'Crystal Vault',
    description: `Stores +1,000 ${CURRENCY_NAME}.`,
    category: 'storage',
    baseCost: { crystalis: 400 },
    requires: { plotsUnlocked: 1 },
    storage: { crystalis: 1000 },
  },
  compostBin: {
    id: 'compostBin',
    label: 'Compost Bin',
    description: 'Stores +500 Fertilizer.',
    category: 'storage',
    baseCost: { crystalis: 150, fertilizer: 100 },
    requires: { plotsUnlocked: 1 },
    storage: { fertilizer: 500 },
  },
  waterTrough: {
    id: 'waterTrough',
    label: 'Water Trough',
    description: 'Stores +500 Water.',
    category: 'storage',
    baseCost: { crystalis: 150, water: 100 },
    requires: { plotsUnlocked: 1 },
    storage: { water: 500 },
  },
  rainBarrel: {
    id: 'rainBarrel',
    label: 'Rain Barrel',
    description: 'Stores +1,000 Water.',
    category: 'storage',
    baseCost: { crystalis: 200, clayPots: 5 },
    requires: { upgrades: ['riverbankDigging'] },
    storage: { water: 1000 },
  },
  materialShed: {
    id: 'materialShed',
    label: 'Material Shed',
    description: 'Stores +100 of each raw good and +50 of each refined good.',
    category: 'storage',
    baseCost: { crystalis: 800 },
    requires: { plotsUnlocked: 3 },
    storage: {
      geodes: 100,
      wormCastings: 100,
      clay: 100,
      prisms: 50,
      richLoam: 50,
      clayPots: 50,
    },
  },
  gemWorkshop: {
    id: 'gemWorkshop',
    label: 'Gem Workshop',
    description: '2 Gem Cutter slots: Geodes → Prisms.',
    category: 'workshop',
    baseCost: { crystalis: 800, water: 200 },
    requires: { upgrades: ['geodeSifting'] },
    workerSlots: 2,
  },
  pottingShed: {
    id: 'pottingShed',
    label: 'Potting Shed',
    description: '2 Soil Mixer slots: Worm Castings → Rich Loam.',
    category: 'workshop',
    baseCost: { crystalis: 600, fertilizer: 300 },
    requires: { upgrades: ['wormFarming'] },
    workerSlots: 2,
  },
  potteryKiln: {
    id: 'potteryKiln',
    label: 'Pottery Kiln',
    description: '2 Potter slots: Clay → Clay Pots.',
    category: 'workshop',
    baseCost: { crystalis: 600, water: 300 },
    requires: { upgrades: ['riverbankDigging'] },
    workerSlots: 2,
  },
};

// ---------------------------------------------------------------- upgrades

export const UPGRADE_IDS = [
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
] as const;
export type UpgradeId = (typeof UPGRADE_IDS)[number];

export interface UpgradeDef {
  id: UpgradeId;
  label: string;
  description: string;
  cost: Cost;
  requires: Requirement;
  effects: Effect[];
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

export const UPGRADES: Record<UpgradeId, UpgradeDef> = {
  gnomeVillage: {
    id: 'gnomeVillage',
    label: 'Gnome Village',
    description: 'Gnomes move in. Hire them, house them, give them jobs.',
    cost: { crystalis: 500 },
    requires: { plotsUnlocked: 1 },
    effects: [],
  },
  sturdyGloves: {
    id: 'sturdyGloves',
    label: 'Sturdy Gloves',
    description: `+1 ${CURRENCY_NAME} per click.`,
    cost: { crystalis: 100 },
    requires: { plotsUnlocked: 1 },
    effects: [add('clickFlat', 1)],
  },
  ironPickaxes: {
    id: 'ironPickaxes',
    label: 'Iron Pickaxes',
    description: 'Composters work 25% faster.',
    cost: { crystalis: 1000 },
    requires: VILLAGE,
    effects: [mult('job.composter', 0.25)],
  },
  crystalDrills: {
    id: 'crystalDrills',
    label: 'Crystal Drills',
    description: 'Crystal Miners work 25% faster.',
    cost: { crystalis: 1500 },
    requires: VILLAGE,
    effects: [mult('job.crystalMiner', 0.25)],
  },
  sturdyBuckets: {
    id: 'sturdyBuckets',
    label: 'Sturdy Buckets',
    description: 'Water Carriers work 25% faster.',
    cost: { crystalis: 800, water: 200 },
    requires: VILLAGE,
    effects: [mult('job.waterCarrier', 0.25)],
  },
  gardenPaths: {
    id: 'gardenPaths',
    label: 'Garden Paths',
    description: 'Visitors linger: garden income +25%.',
    cost: { crystalis: 2500 },
    requires: { plotsUnlocked: 2 },
    effects: [mult('gardenIncome', 0.25)],
  },
  waspWatch: {
    id: 'waspWatch',
    label: 'Wasp Watch',
    description: 'Unlocks the Guardian job to defend against wasp raids.',
    cost: { crystalis: 1200 },
    requires: VILLAGE,
    effects: [],
  },
  geodeSifting: {
    id: 'geodeSifting',
    label: 'Geode Sifting',
    description: 'Crystal Miners sometimes find Geodes.',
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
  facetingWheel: {
    id: 'facetingWheel',
    label: 'Faceting Wheel',
    description: 'Gem Cutters work 50% faster.',
    cost: { prisms: 15, crystalis: 500 },
    requires: { buildings: { gemWorkshop: 1 } },
    effects: [mult('job.gemCutter', 0.5)],
  },
  compostSieve: {
    id: 'compostSieve',
    label: 'Compost Sieve',
    description: 'Soil Mixers work 50% faster.',
    cost: { richLoam: 15, crystalis: 500 },
    requires: { buildings: { pottingShed: 1 } },
    effects: [mult('job.soilMixer', 0.5)],
  },
  glazedKiln: {
    id: 'glazedKiln',
    label: 'Glazed Kiln',
    description: 'Potters work twice as fast.',
    cost: { clayPots: 20, crystalis: 500 },
    requires: { buildings: { potteryKiln: 1 } },
    effects: [mult('job.potter', 1)],
  },
  prismLanterns: {
    id: 'prismLanterns',
    label: 'Prism Lanterns',
    description: 'Scattered light draws admirers: garden income +25%.',
    cost: { prisms: 25, crystalis: 800 },
    requires: { upgrades: ['geodeSifting'] },
    effects: [mult('gardenIncome', 0.25)],
  },
  sunCatchers: {
    id: 'sunCatchers',
    label: 'Sun Catchers',
    description: 'The light attracts butterflies: releasing costs 15% less.',
    cost: { prisms: 40 },
    requires: { upgrades: ['geodeSifting'] },
    effects: [mult('releaseCost', -0.15)],
  },
  crystalPickaxes: {
    id: 'crystalPickaxes',
    label: 'Crystal Pickaxes',
    description: 'Clicks gain +2% of your Crystalis per second.',
    cost: { prisms: 15, crystalis: 900 },
    requires: { upgrades: ['geodeSifting'] },
    effects: [add('clickPctOfIncome', 0.02)],
  },
  gemLinedVault: {
    id: 'gemLinedVault',
    label: 'Gem-Lined Vault',
    description: `Doubles ${CURRENCY_NAME} storage.`,
    cost: { prisms: 60 },
    requires: { upgrades: ['geodeSifting'] },
    effects: [mult('cap.crystalis', 1)],
  },
  raisedBeds: {
    id: 'raisedBeds',
    label: 'Raised Beds',
    description: 'Each plant supports 15 caterpillars instead of 10.',
    cost: { richLoam: 30 },
    requires: { upgrades: ['wormFarming'] },
    effects: [add('caterpillarCapPerPlant', 5)],
  },
  loamMulch: {
    id: 'loamMulch',
    label: 'Loam Mulch',
    description: 'Planting costs 25% less Fertilizer.',
    cost: { richLoam: 20 },
    requires: { upgrades: ['wormFarming'] },
    effects: [mult('plantFertilizerCost', -0.25)],
  },
  hostPlantNursery: {
    id: 'hostPlantNursery',
    label: 'Host Plant Nursery',
    description: 'Caterpillars spawn 20% faster.',
    cost: { richLoam: 40, crystalis: 900 },
    requires: { upgrades: ['wormFarming'] },
    effects: [mult('caterpillarSpawn', 0.2)],
  },
  seedlingPots: {
    id: 'seedlingPots',
    label: 'Seedling Pots',
    description: 'Fewer seeds fail: seeds cost 25% less.',
    cost: { clayPots: 15 },
    requires: { upgrades: ['riverbankDigging'] },
    effects: [mult('seedCost', -0.25)],
  },
  puddlingDishes: {
    id: 'puddlingDishes',
    label: 'Puddling Dishes',
    description:
      'Butterflies sip minerals from wet clay: hatching is 20% faster.',
    cost: { clayPots: 30 },
    requires: { upgrades: ['riverbankDigging'] },
    effects: [mult('hatchRate', 0.2)],
  },
  clayIrrigation: {
    id: 'clayIrrigation',
    label: 'Clay Irrigation',
    description: 'Plants use 30% less water.',
    cost: { clayPots: 25 },
    requires: { upgrades: ['riverbankDigging'] },
    effects: [mult('plantWaterUse', -0.3)],
  },
  prismGreenhouse: {
    id: 'prismGreenhouse',
    label: 'Prism Greenhouse',
    description: 'Caterpillars spawn 30% faster in every plot.',
    cost: { prisms: 50, clayPots: 50 },
    requires: { upgrades: ['geodeSifting', 'riverbankDigging'] },
    effects: [mult('caterpillarSpawn', 0.3)],
  },
};

// ------------------------------------------------------------ achievements

export const ACHIEVEMENT_IDS = [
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
] as const;
export type AchievementId = (typeof ACHIEVEMENT_IDS)[number];

export interface AchievementDef {
  id: AchievementId;
  label: string;
  description: string;
}

/** Each achievement earned adds this much garden income (Cookie Clicker's milk). */
export const ACHIEVEMENT_GARDEN_BONUS = 0.02;

export const ACHIEVEMENTS: Record<AchievementId, AchievementDef> = {
  firstSprout: {
    id: 'firstSprout',
    label: 'First Sprout',
    description: 'Plant your first seed.',
  },
  metamorphosis: {
    id: 'metamorphosis',
    label: 'Metamorphosis',
    description: 'Hatch your first butterfly.',
  },
  firstRelease: {
    id: 'firstRelease',
    label: 'Kaleidoscope',
    description: 'Release butterflies into the garden.',
  },
  allPlots: {
    id: 'allPlots',
    label: 'Full Bloom',
    description: 'Unlock every plot.',
  },
  clicker: { id: 'clicker', label: 'Clicker', description: 'Click 100 times.' },
  clickFiend: {
    id: 'clickFiend',
    label: 'Click Fiend',
    description: 'Click 1,000 times.',
  },
  firstGnome: {
    id: 'firstGnome',
    label: 'Neighbours',
    description: 'Hire your first gnome.',
  },
  hamlet: { id: 'hamlet', label: 'Hamlet', description: 'Reach 5 gnomes.' },
  village: { id: 'village', label: 'Village', description: 'Reach 15 gnomes.' },
  prismatic: {
    id: 'prismatic',
    label: 'Prismatic',
    description: 'Cut your first Prism.',
  },
  swarm: {
    id: 'swarm',
    label: 'Swarm',
    description: 'Hatch 1,000 butterflies.',
  },
  gardenOfWonders: {
    id: 'gardenOfWonders',
    label: 'Garden of Wonders',
    description: 'Have 25 butterfly groups in the garden.',
  },
  tycoon: {
    id: 'tycoon',
    label: 'Tycoon',
    description: `Earn 100,000 ${CURRENCY_NAME} in total.`,
  },
};

// ------------------------------------------------------------------ events

export const EVENT_IDS = [
  'aphids',
  'rainstorm',
  'waspRaid',
  'festival',
  'crystalVein',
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
}

export const EVENT_ROLL = {
  /** Seconds between rolls. */
  intervalSec: 60,
  /** Chance an eligible event fires on each roll. */
  chance: 0.3,
  /** Events only start after this much play time. */
  graceSec: 180,
};

export const EVENTS: Record<EventId, EventDef> = {
  aphids: { id: 'aphids', label: 'Aphids', weight: 3, cooldownSec: 300 },
  rainstorm: {
    id: 'rainstorm',
    label: 'Rainstorm',
    weight: 3,
    cooldownSec: 240,
  },
  waspRaid: { id: 'waspRaid', label: 'Wasp raid', weight: 2, cooldownSec: 420 },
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
    label: 'Crystal vein',
    weight: 2,
    cooldownSec: 300,
  },
};

export const EVENT_TUNING = {
  aphidLoss: 0.2,
  aphidGardenerReduction: 0.05,
  aphidMinShare: 0.25,
  rainstormWater: 200,
  waspLoss: 0.15,
  waspGuardianReduction: 0.1,
  crystalVeinSeconds: 30,
  crystalVeinMinimum: 50,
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
