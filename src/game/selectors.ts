// Derived values. Nothing here is stored, so changing a formula or an upgrade
// takes effect on every save immediately.

import { SILVER_SCALE, postcardIncome } from './journeyRoute';
import {
  ACHIEVEMENTS,
  BLEND_UPGRADE_IDS,
  BUFFS,
  BuffId,
  EventId,
  GOLDEN,
  BUILDINGS,
  BUILDING_IDS,
  DEITY_KINDS,
  BuildingId,
  CLICK,
  Cost,
  BandId,
  Effect,
  EffectTarget,
  EVENTS,
  GNOMES,
  GNOME_UPKEEP,
  mushroomUpgradeId,
  GROWTH,
  DEVOTION,
  offeringNectarAt,
  roundPrice,
  EVENT_TUNING,
  GARDEN,
  GARDEN_EXPANSIONS,
  JOBS,
  JOB_IDS,
  BaseResourceId,
  GatherResourceId,
  JobId,
  PLANT_GROWTH,
  MARKET,
  PLOTS,
  POLLINATOR_BONUS,
  PLOT_IDS,
  TRADE_GOODS,
  TradeGood,
  PlotId,
  RESOURCES,
  RESOURCE_IDS,
  SEASON,
  Requirement,
  ResourceId,
  SETTLEMENT_TITLES,
  SIGHTING,
  UPGRADES,
  UPGRADE_IDS,
  WONDER,
  seasonReward,
  UpgradeId,
  UNLOCK_LIFT,
} from './config';
import type { DeityId } from './deities';
import { Light, lightEffects, phaseAt } from './daynight';
import {
  Modifier,
  applyModifier,
  clickPower as clickPowerFormula,
  happinessMultiplier,
  happinessValue,
  releaseCost as releaseCostFormula,
  scaleCost,
  scaledCost,
} from './formulas';
import { keepsakeEffects } from './rareGoods';
import { MUSHROOM_IDS, MushroomId } from './mushrooms';
import { ActiveEvent, GameState, PlotState } from './state';

// ----------------------------------------------------------------- effects

/** Garden income from achievements: +2% per milestone, +1% per other. */
export const achievementBonus = (state: GameState): number =>
  state.achievements.reduce(
    (sum, id) => sum + (ACHIEVEMENTS[id]?.bonus ?? 0),
    0
  );

/** The part of the day whose effects apply. */
export const lightOf = (state: GameState): Light =>
  state.averageLight ? 'average' : phaseAt(state.clock).phase;

export const activeEffects = (state: GameState): Effect[] => {
  const effects: Effect[] = [];
  for (const id of state.upgrades) effects.push(...UPGRADES[id].effects);
  for (const job of JOB_IDS) {
    const perWorker = JOBS[job].perWorkerEffect;
    const count = state.jobs[job];
    if (perWorker && count > 0) {
      effects.push({ ...perWorker, value: perWorker.value * count });
    }
  }
  for (const id of BUILDING_IDS) {
    const bonus = BUILDINGS[id].gardenIncome;
    if (bonus && state.buildings[id] > 0) {
      effects.push(mult('gardenIncome', bonus * state.buildings[id]));
    }
  }
  if (state.achievements.length > 0) {
    effects.push(mult('gardenIncome', achievementBonus(state)));
  }
  for (const event of state.events.active) {
    const { effects: always, plotEffects } = EVENTS[event.id];
    effects.push(...(always ?? []));
    if (event.plot && plotEffects) effects.push(...plotEffects(event.plot));
  }
  for (const buff of state.buffs) effects.push(...BUFFS[buff.id].effects);
  if (state.devotion.deity) {
    effects.push(...DEITY_KINDS[state.devotion.deity].blessingEffects);
  }
  const { count, blessings } = state.seasons;
  for (let i = 0; i < count; i++) {
    effects.push(mult('gardenIncome', SEASON.gardenIncome));
  }
  for (const deity of new Set(blessings)) {
    effects.push(...seasonReward(deity, seasonsWith(state, deity)).effects);
  }
  for (const id of PLOT_IDS) {
    const level = state.golden.levels[id];
    if (!level) continue;
    const bonus = level * GOLDEN.levelBonus;
    effects.push(mult(`income.${id}`, bonus), mult(`growth.${id}`, bonus));
  }
  const { postcards, scales } = state.journey;
  if (postcards.length > 0)
    effects.push(mult('gardenIncome', postcardIncome(postcards)));
  if (scales > 0)
    effects.push(mult('income.milkweed', scales * SILVER_SCALE.income));
  effects.push(...keepsakeEffects(state.trader.keepsakes));
  effects.push(...lightEffects(lightOf(state)));
  return effects;
};

const mult = (target: EffectTarget, value: number): Effect => ({
  target,
  op: 'mult',
  value,
});

type ModifierTable = Map<EffectTarget, Modifier>;

/**
 * Effects only change when one of these does. Ticks mutate a fresh copy of
 * state, so caching on the parts themselves (not the state) stays correct.
 */
const effectInputs = (state: GameState) => [
  state.upgrades,
  state.jobs,
  state.buildings,
  state.achievements,
  state.events.active,
  state.buffs,
  state.devotion.deity,
  state.seasons,
  state.golden.levels,
  state.journey.postcards,
  state.journey.scales,
  state.trader.keepsakes,
  lightOf(state),
];
const modifierCache = new WeakMap<
  object,
  { inputs: unknown[]; table: ModifierTable }
>();

export const modifierTable = (state: GameState): ModifierTable => {
  const inputs = effectInputs(state);
  const cached = modifierCache.get(state.upgrades);
  if (cached && cached.inputs.every((v, i) => v === inputs[i])) {
    return cached.table;
  }
  const table: ModifierTable = new Map();
  for (const e of activeEffects(state)) {
    const mod = table.get(e.target) ?? { add: 0, mult: 1 };
    table.set(
      e.target,
      e.op === 'add'
        ? { ...mod, add: mod.add + e.value }
        : { ...mod, mult: mod.mult * (1 + e.value) }
    );
  }
  modifierCache.set(state.upgrades, { inputs, table });
  return table;
};

export const modifier = (state: GameState, target: EffectTarget): Modifier =>
  modifierTable(state).get(target) ?? { add: 0, mult: 1 };

export const modified = (
  state: GameState,
  target: EffectTarget,
  base: number
): number => applyModifier(base, modifier(state, target));

// ----------------------------------------------------------- requirements

/** Upgrade lists are replaced, never mutated, so each gets one Set. */
const ownedSets = new WeakMap<UpgradeId[], Set<UpgradeId>>();

export const hasUpgrade = (state: GameState, id: UpgradeId): boolean => {
  let owned = ownedSets.get(state.upgrades);
  if (!owned) {
    owned = new Set(state.upgrades);
    ownedSets.set(state.upgrades, owned);
  }
  return owned.has(id);
};

export const plotsUnlocked = (state: GameState) =>
  PLOT_IDS.filter((id) => state.plots[id].unlocked).length;

export const meetsRequirement = (state: GameState, req: Requirement): boolean =>
  (req.upgrades ?? []).every((id) => hasUpgrade(state, id)) &&
  plotsUnlocked(state) >= (req.plotsUnlocked ?? 0) &&
  Object.entries(req.buildings ?? {}).every(
    ([id, n]) => state.buildings[id as BuildingId] >= (n as number)
  ) &&
  Object.entries(req.kaleidoscopes ?? {}).every(
    ([id, n]) => state.plots[id as PlotId].kaleidoscopes >= (n as number)
  ) &&
  (req.deity === undefined ||
    (req.deity === 'any'
      ? state.devotion.deity !== null
      : state.devotion.deity === req.deity)) &&
  (req.wonder === undefined || state.devotion.complete === req.wonder) &&
  (req.devotion === undefined || state.devotion.level >= req.devotion);

export const canAfford = (state: GameState, cost: Cost): boolean =>
  Object.entries(cost).every(
    ([id, amount]) => state.resources[id as ResourceId] >= (amount as number)
  );

// --------------------------------------------------------------- storage

/** Storage buildings multiply the base cap, so caps keep pace with tiers. */
export const resourceCap = (state: GameState, id: ResourceId): number => {
  const base = RESOURCES[id].baseCap;
  if (base === Infinity) return Infinity;
  const fromBuildings = BUILDING_IDS.reduce(
    (sum, b) => sum + (BUILDINGS[b].storage?.[id] ?? 0) * state.buildings[b],
    0
  );
  return modified(state, `cap.${id}`, base + fromBuildings);
};

export const isDiscovered = (state: GameState, id: ResourceId): boolean => {
  const by = RESOURCES[id].discoveredBy;
  return !by || hasUpgrade(state, by);
};

export const discoveredMaterials = (state: GameState): ResourceId[] =>
  RESOURCE_IDS.filter(
    (id) => RESOURCES[id].kind !== 'base' && isDiscovered(state, id)
  );

// ------------------------------------------------------------------ gnomes

export const housing = (state: GameState): number =>
  BUILDING_IDS.reduce(
    (sum, b) => sum + (BUILDINGS[b].housing ?? 0) * state.buildings[b],
    0
  );

export const employed = (state: GameState): number =>
  JOB_IDS.reduce((sum, job) => sum + state.jobs[job], 0);

export const unemployed = (state: GameState): number =>
  Math.max(0, state.population - employed(state));

export const jobSlots = (state: GameState, job: JobId): number => {
  const building = JOBS[job].building;
  if (!building) return Infinity;
  return state.buildings[building] * (BUILDINGS[building].workerSlots ?? 0);
};

export const isJobAvailable = (state: GameState, job: JobId): boolean =>
  meetsRequirement(state, JOBS[job].requires);

export const availableJobs = (state: GameState): JobId[] =>
  JOB_IDS.filter((job) => isJobAvailable(state, job));

export const totalKaleidoscopes = (state: GameState): number =>
  PLOT_IDS.reduce((sum, id) => sum + state.plots[id].kaleidoscopes, 0);

export const happiness = (state: GameState): number =>
  happinessValue({
    kaleidoscopes: totalKaleidoscopes(state),
    population: state.population,
    unemployed: unemployed(state),
    bonus: modifier(state, 'happiness').add,
    hungry: state.hunger.starving && state.population > 0,
  });

export const workMultiplier = (state: GameState): number =>
  happinessMultiplier(happiness(state));

/** Output multiplier for one gnome in `job` (upgrades × happiness). */
export const jobEfficiency = (state: GameState, job: JobId): number =>
  modified(state, `job.${job}`, 1) * workMultiplier(state);

export const hireCost = (state: GameState): Cost => ({
  crystalis: scaledCost(
    GNOMES.hireBaseCost,
    state.population,
    GNOMES.hireGrowth
  ),
  mushrooms: Math.ceil(
    modified(
      state,
      'hireMushrooms',
      GNOMES.hireMushroomBase * GNOMES.hireMushroomGrowth ** state.population
    )
  ),
});

/** Mushrooms the whole village eats per second. */
export const gnomeUpkeep = (state: GameState): number =>
  state.population *
  modified(state, 'gnomeUpkeep', GNOME_UPKEEP.perGnomePerSec);

/** Mushroom kinds grown so far, in the order they unlock. */
export const ownedMushrooms = (state: GameState): MushroomId[] =>
  MUSHROOM_IDS.filter((kind) => hasUpgrade(state, mushroomUpgradeId(kind)));

/** Most mushroom clusters the Mushroom Garden draws. */
export const MAX_CLUSTERS = 24;

/**
 * Clusters to draw: one of each kind grown, plus one per Forager, shared
 * out in turn, up to MAX_CLUSTERS.
 */
export const clusterLayout = (
  kinds: readonly MushroomId[],
  foragers: number
): MushroomId[] => {
  if (kinds.length === 0) return [];
  const count = Math.min(MAX_CLUSTERS, kinds.length + Math.max(0, foragers));
  return Array.from({ length: count }, (_, i) => kinds[i % kinds.length]);
};

/** Mushrooms gathered minus eaten, per second. */
export const mushroomBalance = (state: GameState): number =>
  jobProduction(state, 'forager') - gnomeUpkeep(state);

export const settlementTitle = (state: GameState): string =>
  [...SETTLEMENT_TITLES]
    .reverse()
    .find((t) => state.population >= t.minPopulation)!.title;

// ------------------------------------------------------------------- plots

export const isPlotPurchasable = (state: GameState, plot: PlotId): boolean => {
  const order = PLOTS[plot].order;
  if (order === 1) return true;
  const previous = PLOT_IDS.find((id) => PLOTS[id].order === order - 1)!;
  return state.plots[previous].unlocked;
};

export const plotUnlockCost = (plot: PlotId): Cost => ({
  crystalis: roundPrice(
    PLOTS[plot].unlockCost * (UNLOCK_LIFT[PLOTS[plot].order] ?? 1)
  ),
  ...PLOTS[plot].habitatCost,
});

/** Seeds get pricier with every seed held or planted in that plot. */
export const seedCost = (state: GameState, plot: PlotId): Cost => ({
  crystalis: Math.ceil(
    modified(
      state,
      'seedCost',
      scaledCost(
        PLOTS[plot].seedCost,
        state.plots[plot].plants + state.plots[plot].seeds
      )
    )
  ),
});

/**
 * Fertilizer and water to plant one more: each plant in a plot costs
 * ×PLANT_GROWTH the last. Water savings (Clay Irrigation, Rillwen) cut the
 * water to settle it in, as they cut what plants drink.
 */
export const plantCost = (state: GameState, plot: PlotId): Cost => ({
  fertilizer: Math.ceil(
    modified(
      state,
      'plantFertilizerCost',
      scaledCost(
        PLOTS[plot].plantFertilizerBase,
        state.plots[plot].plants,
        PLANT_GROWTH
      )
    )
  ),
  water: Math.ceil(
    modified(
      state,
      'plantWaterUse',
      scaledCost(
        PLOTS[plot].plantWaterBase,
        state.plots[plot].plants,
        PLANT_GROWTH
      )
    )
  ),
});

/** Butterflies needed to release the next group into the garden. */
export const releaseCost = (state: GameState, plot: PlotId): number =>
  Math.ceil(
    modified(
      state,
      'releaseCost',
      releaseCostFormula(
        PLOTS[plot].releaseBase,
        state.plots[plot].kaleidoscopes
      )
    )
  );

export const caterpillarCap = (state: GameState, plot: PlotId): number =>
  state.plots[plot].plants *
  modified(state, 'caterpillarCapPerPlant', GROWTH.caterpillarCapPerPlant);

/** Rarer species spawn and hatch more slowly. */
export const caterpillarSpawnPerPlant = (
  state: GameState,
  plot?: PlotId
): number =>
  modified(state, 'caterpillarSpawn', GROWTH.caterpillarSpawnPerPlant) *
  (plot ? PLOTS[plot].rarity * modified(state, `growth.${plot}`, 1) : 1);

export const hatchRate = (state: GameState, plot?: PlotId): number =>
  modified(state, 'hatchRate', GROWTH.hatchRate) *
  (plot ? PLOTS[plot].rarity * modified(state, `growth.${plot}`, 1) : 1);

/** Chrysalises on the tree waiting to be clicked open. */
export const readyChrysalises = (plot: PlotState): number =>
  plot.ready + (plot.readyIn <= 0 ? 1 : 0);

/** Why a plot wants you: a release, a ready chrysalis, a seed to plant. */
export type AttentionReason = 'release' | 'chrysalis' | 'plant';

export const plotAttention = (
  state: GameState,
  plot: PlotId
): AttentionReason[] => {
  const p = state.plots[plot];
  if (!p.unlocked) return [];
  const reasons: AttentionReason[] = [];
  if (Math.floor(p.butterflies) >= releaseCost(state, plot)) {
    reasons.push('release');
  }
  if (readyChrysalises(p) > 0) reasons.push('chrysalis');
  if (p.seeds > 0 && canAfford(state, plantCost(state, plot))) {
    reasons.push('plant');
  }
  return reasons;
};

/** An active event's name, and where a blessing landed. */
export const eventLabel = ({ id, plot }: ActiveEvent): string =>
  plot ? `🧚 ${EVENTS[id].label}: ${PLOTS[plot].hostPlant}` : EVENTS[id].label;

/** Blessings on a plot right now. */
export const plotBlessings = (state: GameState, plot: PlotId): ActiveEvent[] =>
  state.events.active.filter((e) => e.plot === plot);

/** Plots with a release or a chrysalis waiting: the Garden tab's badge. */
export const plotsNeedingYou = (state: GameState): number =>
  PLOT_IDS.filter((id) => plotAttention(state, id).some((r) => r !== 'plant'))
    .length;

/** Groups Release all would release now, across every plot. */
export const releasableGroups = (state: GameState, band?: BandId): number => {
  let groups = 0;
  for (const id of PLOT_IDS) {
    const p = state.plots[id];
    if (!p.unlocked || (band && PLOTS[id].band !== band)) continue;
    let have = Math.floor(p.butterflies);
    let k = p.kaleidoscopes;
    for (let guard = 0; guard < 1_000; guard++) {
      const cost = Math.ceil(
        modified(
          state,
          'releaseCost',
          releaseCostFormula(PLOTS[id].releaseBase, k)
        )
      );
      if (have < cost) break;
      have -= cost;
      k++;
      groups++;
    }
  }
  return groups;
};

/** Rarer species' chrysalises hang longer before they open. */
export const emergeRate = (state: GameState, plot?: PlotId): number =>
  modified(state, 'emergeRate', GROWTH.emergeRate) *
  (plot ? PLOTS[plot].rarity : 1);

/** Butterflies a plot's chrysalises open into per second right now. */
export const butterflyRate = (state: GameState, plot: PlotId): number =>
  state.plots[plot].unlocked
    ? state.plots[plot].chrysalises * emergeRate(state, plot)
    : 0;

/** Butterflies every plot hatches per second, together. */
export const totalButterflyRate = (state: GameState): number =>
  PLOT_IDS.reduce((sum, id) => sum + butterflyRate(state, id), 0);

export const totalPlants = (state: GameState): number =>
  PLOT_IDS.reduce((sum, id) => sum + state.plots[id].plants, 0);

/** What buildings like the Spring Well make on their own, per second. */
export const buildingProduction = (
  state: GameState,
  resource: ResourceId
): number =>
  BUILDING_IDS.reduce((sum, b) => {
    const made = BUILDINGS[b].produces;
    return made?.resource === resource
      ? sum + state.buildings[b] * modified(state, `building.${b}`, made.rate)
      : sum;
  }, 0);

/** Water one of this species' plants drinks per second; rarer drink more. */
export const waterPerPlant = (state: GameState, plot: PlotId): number =>
  PLOTS[plot].waterMult *
  modified(state, 'plantWaterUse', GROWTH.plantWaterUse);

/** Water one plot's plants drink per second. */
export const plotWaterUse = (state: GameState, plot: PlotId): number =>
  state.plots[plot].plants * waterPerPlant(state, plot);

export const plantWaterUse = (state: GameState): number =>
  PLOT_IDS.reduce((sum, plot) => sum + plotWaterUse(state, plot), 0);

// ------------------------------------------------------------------ income

/** Income per released group of one species, before garden-wide bonuses. */
export const speciesIncomePerGroup = (state: GameState, plot: PlotId) =>
  modified(state, `income.${plot}`, PLOTS[plot].incomePerKaleidoscope);

/** +POLLINATOR_BONUS of garden income for every released group. */
export const pollinatorMultiplier = (state: GameState): number =>
  1 + POLLINATOR_BONUS * totalKaleidoscopes(state);

/**
 * Multiplier every species shares: upgrades, achievements, Lenses, buffs
 * and the pollinator bonus.
 */
export const gardenMultiplier = (state: GameState): number =>
  modified(state, 'gardenIncome', 1) *
  pollinatorMultiplier(state) *
  crowdingFactor(state);

/** Butterfly groups the Flower Garden has room for: doubled per expansion. */
export const gardenRoom = (state: GameState): number =>
  GARDEN.baseRoom * 2 ** state.gardenExpansions;

const ROMAN = ['II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

/** Expansion number n (0 is the first): its name and Nectar price. */
export const gardenExpansion = (n: number): { label: string; cost: Cost } => {
  const named = GARDEN_EXPANSIONS[n];
  const priceOf = (i: number) =>
    PLOTS[PLOT_IDS[GARDEN_EXPANSIONS[i].priceAt - 1]].unlockCost *
    GARDEN_EXPANSIONS[i].share;
  if (named) {
    return { label: named.label, cost: { crystalis: roundPrice(priceOf(n)) } };
  }
  const last = GARDEN_EXPANSIONS.length - 1;
  const extra = n - last;
  return {
    label: `${GARDEN_EXPANSIONS[last].label} ${ROMAN[extra - 1] ?? extra + 1}`,
    cost: {
      crystalis: roundPrice(priceOf(last) * GARDEN.lateGrowth ** extra),
    },
  };
};

/** The next expansion: always on offer, whatever you've unlocked. */
export const nextExpansion = (state: GameState) =>
  gardenExpansion(state.gardenExpansions);

/**
 * Groups past the room earn only GARDEN.crowdedShare, so the whole garden
 * earns this share of what it would with room for everyone.
 */
export const crowdingFactor = (state: GameState): number => {
  const groups = totalKaleidoscopes(state);
  const room = gardenRoom(state);
  if (groups <= room) return 1;
  return (room + (groups - room) * GARDEN.crowdedShare) / groups;
};

export const speciesIncome = (state: GameState, plot: PlotId): number =>
  state.plots[plot].kaleidoscopes *
  speciesIncomePerGroup(state, plot) *
  gardenMultiplier(state);

export const gardenIncome = (state: GameState): number =>
  gardenMultiplier(state) *
  PLOT_IDS.reduce(
    (sum, id) =>
      sum + state.plots[id].kaleidoscopes * speciesIncomePerGroup(state, id),
    0
  );

export const clickPower = (state: GameState): number =>
  modified(
    state,
    'clickPower',
    clickPowerFormula(
      modified(state, 'clickFlat', CLICK.flat),
      modified(state, 'clickPctOfIncome', CLICK.pctOfIncome),
      gardenIncome(state) + jobProduction(state, 'crystalMiner')
    )
  );

/** The gnomes whose output a gathering click can borrow. */
const GATHER_JOB: Record<GatherResourceId, JobId> = {
  fertilizer: 'composter',
  water: 'waterCarrier',
  mushrooms: 'forager',
};

/**
 * What one click on a resource's button gathers: Nectar's click power, or
 * for the others a flat amount plus some seconds of what your gnomes (and
 * Spring Wells) bring in.
 */
export const gatherPower = (
  state: GameState,
  resource: BaseResourceId
): number => {
  if (resource === 'crystalis') return clickPower(state);
  const flat = modified(state, `gather.${resource}`, 1);
  const sec = modified(state, `gatherSec.${resource}`, 0);
  return (
    flat +
    sec *
      (jobProduction(state, GATHER_JOB[resource]) +
        buildingProduction(state, resource))
  );
};

/** How much of a raw good one lucky click turns up: more as you find more. */
export const rawFindAmount = (state: GameState, raw: ResourceId): number =>
  Math.max(
    1,
    Math.floor(
      CLICK.rawFindSec *
        JOB_IDS.filter((job) => JOBS[job].rawDrop?.resource === raw).reduce(
          (sum, job) => sum + jobRawDrop(state, job),
          0
        )
    )
  );

/** Chance a click on this button turns up a raw good. */
export const rawFindChance = (
  state: GameState,
  resource: BaseResourceId
): number => modified(state, `rawChance.${resource}`, CLICK.rawChance);

/** Base resource a job gathers per second right now. */
const jobBase = (state: GameState, job: JobId): number => {
  const produces = JOBS[job].produces;
  if (!produces) return 0;
  return state.jobs[job] * produces.rate * jobEfficiency(state, job);
};

/**
 * The share of garden income a job brings in too. Better gatherers and more
 * of them raise it, each a little less than the last, and it never reaches
 * the whole of it: a few are always worth having, a whole village isn't.
 */
export const gardenShare = (state: GameState, job: JobId): number => {
  const each = JOBS[job].gardenShare;
  if (!each) return 0;
  const work = state.jobs[job] * each * jobEfficiency(state, job);
  return work / (1 + work);
};

export const jobProduction = (state: GameState, job: JobId): number =>
  jobBase(state, job) + gardenShare(state, job) * gardenIncome(state);

/** Raw by-product a job finds per second (0 until discovered). */
export const jobRawDrop = (state: GameState, job: JobId): number => {
  const def = JOBS[job];
  if (!def.rawDrop || !def.produces) return 0;
  if (!hasUpgrade(state, def.rawDrop.discoveredBy)) return 0;
  return (
    jobBase(state, job) *
    def.rawDrop.chance *
    refinerBoost(state, def.rawDrop.resource)
  );
};

/**
 * Bonuses that speed up refining a raw good (Soil Mixers +25%, say) speed
 * up finding it by as much, so a faster workshop never drains its supply.
 */
export const refinerBoost = (state: GameState, raw: ResourceId): number =>
  JOB_IDS.filter((job) => JOBS[job].refines?.from === raw).reduce(
    (boost, job) => boost * modified(state, `job.${job}`, 1),
    1
  );

/** Raw a specialist job can process per second (limited by slots). */
export const refineCapacity = (state: GameState, job: JobId): number => {
  const def = JOBS[job];
  if (!def.refines) return 0;
  const workers = Math.min(state.jobs[job], jobSlots(state, job));
  return workers * def.refines.rate * jobEfficiency(state, job);
};

/** What one gnome in a job does right now, in a few words. */
export const jobOutputLabel = (state: GameState, job: JobId): string => {
  const def = JOBS[job];
  const eff = jobEfficiency(state, job);
  const fmt = (n: number) =>
    n >= 100 ? String(Math.round(n)) : n.toFixed(n < 10 ? 2 : 1);
  if (def.produces) {
    const { resource, rate } = def.produces;
    return `+${fmt(rate * eff)} ${RESOURCES[resource].icon}/s each`;
  }
  if (def.refines) {
    const { from, to, rate, ratio } = def.refines;
    return `${ratio} ${RESOURCES[from].icon} → 1 ${RESOURCES[to].icon}, ${fmt(rate * eff)} ${RESOURCES[from].icon}/s each`;
  }
  if (def.perWorkerEffect) {
    return `+${Math.round(def.perWorkerEffect.value * 100)}% caterpillar spawning each`;
  }
  if (job === 'guardian') {
    return `covers ${+(1 / EVENT_TUNING.guardiansPerPlot).toFixed(1)} planted plots each`;
  }
  if (job === 'builder') return `+${fmt(eff)} labor/s each`;
  return '';
};

/** Net per-second change shown next to each resource. */
export const resourceRates = (state: GameState): Record<ResourceId, number> => {
  const rates = Object.fromEntries(RESOURCE_IDS.map((id) => [id, 0])) as Record<
    ResourceId,
    number
  >;
  rates.crystalis += gardenIncome(state);
  rates.water -= plantWaterUse(state);
  rates.water += buildingProduction(state, 'water');
  rates.mushrooms -= gnomeUpkeep(state);
  for (const job of JOB_IDS) {
    const def = JOBS[job];
    if (def.produces) rates[def.produces.resource] += jobProduction(state, job);
    if (def.rawDrop) rates[def.rawDrop.resource] += jobRawDrop(state, job);
    if (def.refines) {
      const capacity = refineCapacity(state, job);
      rates[def.refines.from] -= capacity;
      rates[def.refines.to] += capacity / def.refines.ratio;
    }
  }
  return rates;
};

/** Something temporary that's raising Nectar a second right now. */
export interface NectarBoost {
  id: BuffId | EventId;
  label: string;
  icon: string;
  /** What it multiplies the whole rate by. */
  factor: number;
  remaining: number;
  durationSec: number;
}

const BOOST_ICONS: Partial<Record<BuffId | EventId, string>> = {
  massEmergence: '🦋',
  festival: '🎉',
  fairyBloom: '🧚',
  midnightFeast: '🍄',
};

/** Boosts too small to notice, like a bloom on a tiny plot, don't count. */
const SMALLEST_BOOST = 1.01;

/**
 * Every temporary boost to Nectar a second, and what they come to together.
 * Each is measured by working out the rate without it, so it's what you're
 * really getting. Day and night aren't here: they have their own badge.
 */
export const nectarBoosts = (
  state: GameState
): { boosts: NectarBoost[]; total: number } => {
  const { buffs, events } = state;
  if (buffs.length + events.active.length === 0)
    return { boosts: [], total: 1 };
  const rate = resourceRates(state).crystalis;
  const without = (
    keptBuffs: GameState['buffs'],
    keptEvents: ActiveEvent[]
  ): number => {
    const bare = resourceRates({
      ...state,
      // Its own list, so the real state's effects stay cached.
      upgrades: [...state.upgrades],
      buffs: keptBuffs,
      events: { ...events, active: keptEvents },
    }).crystalis;
    return bare > 0 ? rate / bare : 1;
  };
  const boosts = [
    ...buffs.map((b) => ({
      id: b.id,
      label: BUFFS[b.id].label,
      factor: without(
        buffs.filter((o) => o !== b),
        events.active
      ),
      remaining: b.remaining,
      durationSec: BUFFS[b.id].durationSec,
    })),
    ...events.active.map((e) => ({
      id: e.id,
      label: eventLabel(e).replace('🧚 ', ''),
      factor: without(
        buffs,
        events.active.filter((o) => o !== e)
      ),
      remaining: e.remaining,
      durationSec: EVENTS[e.id].durationSec ?? e.remaining,
    })),
  ]
    .filter((b) => b.factor >= SMALLEST_BOOST)
    .map((b) => ({ ...b, icon: BOOST_ICONS[b.id] ?? '✨' }));
  return { boosts, total: boosts.length > 0 ? without([], []) : 1 };
};

/** Where a store is heading, and how soon it gets there. */
export interface StorageOutlook {
  kind: 'filling' | 'draining' | 'full' | 'steady' | 'unlimited';
  /** Seconds until full (filling) or empty (draining). */
  seconds: number;
}

export const storageOutlook = (
  state: GameState,
  id: ResourceId
): StorageOutlook => {
  const cap = resourceCap(state, id);
  const amount = state.resources[id];
  const rate = resourceRates(state)[id];
  if (!Number.isFinite(cap)) return { kind: 'unlimited', seconds: Infinity };
  if (rate >= 0 && amount >= cap - 1e-6) return { kind: 'full', seconds: 0 };
  if (rate > 1e-9) return { kind: 'filling', seconds: (cap - amount) / rate };
  if (rate < -1e-9) return { kind: 'draining', seconds: amount / -rate };
  return { kind: 'steady', seconds: Infinity };
};

/**
 * What the next offering to your deity costs: null before their wonder is
 * finished, and at the top level.
 */
export const offeringCost = (state: GameState): Cost | null => {
  const deity = state.devotion.deity;
  if (!deity || !state.devotion.complete) return null;
  const level = state.devotion.level;
  if (level >= DEVOTION.maxLevel) return null;
  const nectar = offeringNectarAt(level);
  if (deity === 'sun') {
    return { crystalis: roundPrice(nectar * DEVOTION.sunNectarMult) };
  }
  const own = Object.entries(DEVOTION.firstResource[deity]!).map(([id, n]) => [
    id,
    roundPrice((n as number) * DEVOTION.resourceGrowth ** level),
  ]);
  return { crystalis: nectar, ...Object.fromEntries(own) };
};

// -------------------------------------------------------- shop listings

export const buildingCost = (state: GameState, id: BuildingId): Cost =>
  scaleCost(
    BUILDINGS[id].baseCost,
    state.buildings[id],
    1,
    BUILDINGS[id].costGrowth
  );

export const availableBuildings = (state: GameState): BuildingId[] =>
  BUILDING_IDS.filter((id) => meetsRequirement(state, BUILDINGS[id].requires));

/** Upgrades on sale. Devotion upgrades aren't: offerings grant them. */
export const availableUpgrades = (state: GameState): UpgradeId[] =>
  UPGRADE_IDS.filter(
    (id) =>
      !UPGRADES[id].devotion &&
      !hasUpgrade(state, id) &&
      meetsRequirement(state, UPGRADES[id].requires)
  );

export type UpgradeGroup =
  ResourceId | 'species' | 'mushroomKinds' | 'wonder' | 'blend' | 'craft';

/** Nectar blends on sale, cheapest first. */
export const availableBlends = (state: GameState): UpgradeId[] =>
  BLEND_UPGRADE_IDS.filter(
    (id) =>
      !hasUpgrade(state, id) && meetsRequirement(state, UPGRADES[id].requires)
  ).sort((a, b) => UPGRADES[a].cost.crystalis! - UPGRADES[b].cost.crystalis!);

/** Store heading: Species, or the first non-base resource it costs. */
export const upgradeGroup = (id: UpgradeId): UpgradeGroup => {
  if (UPGRADES[id].species) return 'species';
  if (UPGRADES[id].mushroom) return 'mushroomKinds';
  if (UPGRADES[id].blend) return 'blend';
  if (UPGRADES[id].craft) return 'craft';
  if (UPGRADES[id].wonder || UPGRADES[id].devotion) return 'wonder';
  const ids = Object.keys(UPGRADES[id].cost) as ResourceId[];
  return ids.find((r) => RESOURCES[r].kind !== 'base') ?? 'crystalis';
};

// --------------------------------------------------------- rare sightings

export const sightingDelayRange = (state: GameState): [number, number] => {
  const m = modified(state, 'sightingDelay', 1);
  return [SIGHTING.minDelaySec * m, SIGHTING.maxDelaySec * m];
};

export const sightingDuration = (state: GameState): number =>
  modified(state, 'sightingDuration', SIGHTING.durationSec);

// ----------------------------------------------------- deities and wonders

/** Labor your builders put into the wonder each second. */
export const wonderLaborRate = (state: GameState): number =>
  state.jobs.builder * jobEfficiency(state, 'builder');

/** How much of your deity's wonder is built, 0–1. */
export const wonderProgress = (state: GameState): number =>
  Math.min(1, state.devotion.progress / WONDER.labor);

/** Seconds until the wonder is done at today's pace (Infinity if idle). */
export const wonderEta = (state: GameState): number => {
  const rate = wonderLaborRate(state);
  const left = Math.max(0, WONDER.labor - state.devotion.progress);
  return rate > 0 ? left / rate : Infinity;
};

export interface WonderMaterial {
  resource: ResourceId;
  delivered: number;
  total: number;
}

/** Each material the wonder uses: how much builders have used, of all. */
export const wonderMaterials = (state: GameState): WonderMaterial[] => {
  const deity = state.devotion.deity;
  if (!deity) return [];
  return Object.entries(DEITY_KINDS[deity].materials).map(([id, total]) => ({
    resource: id as ResourceId,
    delivered: state.devotion.delivered[id as ResourceId] ?? 0,
    total: total as number,
  }));
};

/** Seasons finished with a deity: their season reward's level. */
export const seasonsWith = (state: GameState, deity: DeityId): number =>
  state.seasons.blessings.filter((id) => id === deity).length;

/** What a New Season asks for, and whether you have it. */
export const seasonNeeds = (state: GameState) => ({
  plots: plotsUnlocked(state) === PLOT_IDS.length,
  wonder: state.devotion.complete,
});

export const canStartSeason = (state: GameState): boolean =>
  Object.values(seasonNeeds(state)).every(Boolean);

/** Renouncing costs more each time you do it. */
export const renounceCost = (state: GameState): Cost => ({
  crystalis:
    UPGRADES.shrine.cost.crystalis! *
    WONDER.renounceMult *
    2 ** state.devotion.renounced,
});

// ------------------------------------------------------------------ market

/** Nectar you make a second: the garden plus Nectar Gatherers. */
export const nectarIncome = (state: GameState): number =>
  Math.max(1, gardenIncome(state) + jobProduction(state, 'crystalMiner'));

/**
 * How fast you make a good, before anything uses it up: gnomes gathering,
 * finding or refining it, and buildings like the Spring Well.
 */
export const grossProduction = (state: GameState, good: ResourceId): number => {
  let rate = buildingProduction(state, good);
  for (const job of JOB_IDS) {
    const def = JOBS[job];
    if (def.produces?.resource === good) rate += jobProduction(state, job);
    if (def.rawDrop?.resource === good) rate += jobRawDrop(state, job);
    if (def.refines?.to === good) {
      rate += refineCapacity(state, job) / def.refines.ratio;
    }
  }
  return rate;
};

/** What active events do to a good's price (Rainstorm: water half price). */
const eventPriceFactor = (state: GameState, good: TradeGood): number =>
  state.events.active.reduce(
    (f, e) => f * (MARKET.eventPrices[e.id]?.[good] ?? 1),
    1
  );

/**
 * Nectar for one unit, before drift: MARKET.premium × what you'd earn while
 * your gnomes make one. It's also what "usual" means for the 🔥 deal.
 */
export const usualPrice = (state: GameState, good: TradeGood): number =>
  (MARKET.premium * nectarIncome(state)) /
  Math.max(MARKET.minRate, grossProduction(state, good));

export const buyPrice = (state: GameState, good: TradeGood): number =>
  usualPrice(state, good) *
  state.market.drift[good] *
  eventPriceFactor(state, good);

/** Selling pays a share of the buy price (more during a Festival). */
export const sellShare = (state: GameState): number =>
  state.events.active.some((e) => e.id === 'festival')
    ? MARKET.festivalSellShare
    : MARKET.sellShare;

export const sellPrice = (state: GameState, good: TradeGood): number =>
  buyPrice(state, good) * sellShare(state);

/** Units the trader has of a good: a share of your storage cap. */
export const marketStock = (state: GameState, good: TradeGood): number =>
  Math.floor(
    state.market.stock[good] * MARKET.stockShare * resourceCap(state, good)
  );

/** Nectar the trader can pay out right now. */
export const traderPurse = (state: GameState): number =>
  state.market.purse * MARKET.purseSec * nectarIncome(state);

/** Most units you can sell: what you have, and what the purse covers. */
export const maxSell = (state: GameState, good: TradeGood): number =>
  Math.max(
    0,
    Math.min(
      Math.floor(state.resources[good]),
      Math.floor(traderPurse(state) / sellPrice(state, good))
    )
  );

/** Most units you can buy: stock, storage room and Nectar all allow it. */
export const maxBuy = (state: GameState, good: TradeGood): number => {
  const room = Math.floor(resourceCap(state, good) - state.resources[good]);
  const affordable = Math.floor(
    state.resources.crystalis / buyPrice(state, good)
  );
  return Math.max(0, Math.min(marketStock(state, good), room, affordable));
};

/** Goods on sale: discovered ones, once the Trading Post is built. */
export const marketGoods = (state: GameState): TradeGood[] =>
  hasUpgrade(state, 'tradingPost')
    ? TRADE_GOODS.filter((g) => isDiscovered(state, g))
    : [];

/** Whether you have what the trader's order asks for. */
export const canFillOrder = (state: GameState): boolean => {
  const order = state.market.order;
  return order !== null && state.resources[order.good] >= order.amount;
};

// ------------------------------------------------------------- next goal

export interface Goal {
  label: string;
  cost: Cost;
  /** How close the slowest part of the price is, 0–1. */
  progress: number;
  /** Seconds until you can pay, or Infinity if some part isn't growing. */
  eta: number;
}

/** What you're saving for: the next species, then the next expansion. */
export const nextGoal = (state: GameState): Goal => {
  const plot = PLOT_IDS.find((id) => !state.plots[id].unlocked);
  const { label, cost } = plot
    ? { label: PLOTS[plot].hostPlant, cost: plotUnlockCost(plot) }
    : nextExpansion(state);
  const rates = resourceRates(state);
  let progress = 1;
  let eta = 0;
  for (const [id, amount] of Object.entries(cost) as [ResourceId, number][]) {
    const have = state.resources[id];
    if (have >= amount) continue;
    progress = Math.min(progress, have / amount);
    const reachable = rates[id] > 0 && resourceCap(state, id) >= amount;
    eta = Math.max(eta, reachable ? (amount - have) / rates[id] : Infinity);
  }
  return { label, cost, progress, eta };
};

/** The good furthest below its usual price, for the 🔥 marker. */
export const bestDeal = (state: GameState): TradeGood | null => {
  const goods = marketGoods(state);
  if (goods.length === 0) return null;
  const ratio = (g: TradeGood) => buyPrice(state, g) / usualPrice(state, g);
  const best = goods.reduce((a, b) => (ratio(b) < ratio(a) ? b : a));
  return ratio(best) < 1 ? best : null;
};
