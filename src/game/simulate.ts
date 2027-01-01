// A scripted player for balance tests. It clicks a few times a second while
// "at the keyboard", buys whatever pays for itself fastest, clicks rare
// sightings, and records when milestones happen. A daily schedule models a
// real player: a few active hours, then offline progress capped like the
// real game's, then nothing until the next session.

import {
  BUILDINGS,
  BuildingId,
  Cost,
  JOB_IDS,
  JOBS,
  JobId,
  PLOTS,
  PLOT_IDS,
  PlotId,
  RESOURCES,
  ResourceId,
  TIMING,
  UPGRADES,
  UpgradeId,
  DEITY_KINDS,
  EVENT_TUNING,
  WONDER,
} from './config';
import { DeityId } from './deities';
import { isGoldenRipe, ripenGolden } from './golden';
import { fly } from './journey';
import { GameAction, gameReducer } from './reducer';
import {
  availableBuildings,
  availableUpgrades,
  buildingCost,
  buildingProduction,
  canAfford,
  gardenIncome,
  hasUpgrade,
  hatchRate,
  gnomeUpkeep,
  hireCost,
  housing,
  isJobAvailable,
  isPlotPurchasable,
  jobEfficiency,
  jobSlots,
  plantCost,
  plantWaterUse,
  plotUnlockCost,
  plotsUnlocked,
  releaseCost,
  resourceCap,
  seedCost,
  speciesIncome,
  speciesIncomePerGroup,
  gardenMultiplier,
  caterpillarCap,
  gardenRoom,
  totalKaleidoscopes,
} from './selectors';
import { GameState, createInitialState } from './state';
import { advanceBy } from './tick';
import { findPlots, passTrader } from './trader';

export type Milestone =
  | `plot:${PlotId}`
  | `tier:${number}`
  | 'gnomeVillage'
  | 'firstGnome'
  | 'firstRelease'
  | 'firstSighting'
  /** Nectar in hand first reached 1e12 (trillions) or 1e15 (quadrillions). */
  | 'bank:1e12'
  | 'bank:1e15'
  | 'shrine'
  | 'wonder';

export interface SimulationResult {
  state: GameState;
  /** Seconds of calendar time (including offline and away time). */
  milestones: Partial<Record<Milestone, number>>;
}

export interface Schedule {
  /** Seconds of active play (clicking and shopping) per day. */
  activeSec: number;
  /** Offline progress counted per day (the game caps it at 8 hours). */
  offlineSec: number;
}

export interface SimulateOptions {
  seed?: number;
  /** Seconds per bot decision; longer steps run faster but click less. */
  stepSec?: number;
  /** Without a schedule the bot plays non-stop. */
  schedule?: Schedule;
  /** The deity the bot follows once it raises a shrine. */
  deity?: DeityId;
  /** Where to begin: a later season, say. A new garden without it. */
  start?: GameState;
}

/** Share of the village the bot puts on its wonder. */
const BUILDER_SHARE = 0.2;
/** How much of full pest cover the bot staffs. */
const DEFENDER_COVER = 0.8;

const DAY = 24 * 60 * 60;
const CLICKS_PER_SEC = {
  crystalis: 3,
  fertilizer: 1,
  water: 1,
  mushrooms: 1,
} as const;

const act = (state: GameState, action: GameAction) =>
  gameReducer(state, action);

const nextLockedPlot = (state: GameState): PlotId | undefined =>
  PLOT_IDS.find((id) => !state.plots[id].unlocked);

/** Nectar the bot keeps in reserve for the next plot. */
const reserve = (state: GameState): number => {
  const plot = nextLockedPlot(state);
  return plot ? PLOTS[plot].unlockCost * 0.5 : 0;
};

/** Spend if it leaves the reserve intact, or it's pocket change. */
const canSpend = (state: GameState, cost: number) =>
  state.resources.crystalis >= cost &&
  (state.resources.crystalis - cost >= reserve(state) ||
    cost <= state.resources.crystalis * 0.02);

// ------------------------------------------------------------- valuation

/** Nectar per second one more plant in `plot` is worth, roughly. */
const plantValue = (state: GameState, plot: PlotId): number => {
  const perPlant =
    (caterpillarCap(state, plot) / Math.max(1, state.plots[plot].plants)) *
    hatchRate(state, plot);
  const capPerPlant = perPlant > 0 ? perPlant : 10 * hatchRate(state, plot);
  const groupsPerSec = capPerPlant / releaseCost(state, plot);
  return (
    groupsPerSec *
    speciesIncomePerGroup(state, plot) *
    gardenMultiplier(state) *
    // A group keeps paying; value it over ten minutes of income.
    600
  );
};

interface Candidate {
  cost: number;
  value: number;
  buy: (s: GameState) => GameState;
}

const candidates = (state: GameState): Candidate[] => {
  const list: Candidate[] = [];
  for (const plot of PLOT_IDS) {
    if (!state.plots[plot].unlocked) continue;
    const fert = plantCost(state, plot).fertilizer!;
    if (fert > resourceCap(state, 'fertilizer')) continue;
    list.push({
      cost: seedCost(state, plot).crystalis!,
      value: plantValue(state, plot),
      buy: (s) => act(s, { type: 'BUY_SEED', plot }),
    });
  }
  for (const id of availableUpgrades(state)) {
    const def = UPGRADES[id];
    if (!def.species || !canAfford(state, def.cost)) continue;
    list.push({
      cost: def.cost.crystalis!,
      value: speciesIncome(state, def.species) || 1e-9,
      buy: (s) => act(s, { type: 'BUY_UPGRADE', upgrade: id }),
    });
  }
  if (availableBuildings(state).includes('crystalVault')) {
    list.push({
      cost: buildingCost(state, 'crystalVault').crystalis!,
      value:
        (gardenIncome(state) / Math.max(1e-9, gardenMultiplier(state))) *
        BUILDINGS.crystalVault.gardenIncome!,
      buy: (s) => act(s, { type: 'BUILD', building: 'crystalVault' }),
    });
  }
  return list;
};

// ------------------------------------------------------------------ jobs

const desiredJobs = (state: GameState): Record<JobId, number> => {
  const jobs = Object.fromEntries(JOB_IDS.map((j) => [j, 0])) as Record<
    JobId,
    number
  >;
  let left = state.population;
  // What the wonder draws each second, so gatherers keep it supplied.
  const wonderDraw = (id: ResourceId) => {
    const deity = state.devotion.deity;
    if (!deity || state.devotion.complete) return 0;
    const builders = Math.ceil(state.population * BUILDER_SHARE);
    const rate = builders * jobEfficiency(state, 'builder');
    return ((DEITY_KINDS[deity].materials[id] ?? 0) * rate) / WONDER.labor;
  };
  const take = (job: JobId, n: number) => {
    if (!isJobAvailable(state, job)) return;
    const k = Math.max(0, Math.min(left, n, jobSlots(state, job)));
    jobs[job] += k;
    left -= k;
  };
  // Feed everyone first, with 15% to spare (one more if the pantry is low).
  const perForager =
    JOBS.forager.produces!.rate * jobEfficiency(state, 'forager');
  const lowPantry =
    state.resources.mushrooms < resourceCap(state, 'mushrooms') * 0.25;
  take(
    'forager',
    Math.ceil(
      ((gnomeUpkeep(state) + wonderDraw('mushrooms')) * 1.15) /
        Math.max(1e-9, perForager)
    ) + (lowPantry ? 1 : 0)
  );
  for (const job of ['gemCutter', 'soilMixer', 'potter'] as JobId[]) {
    take(job, Math.floor(state.population / 6) + 1);
  }
  // Enough water with 30% to spare, at what a carrier really brings in.
  const perCarrier =
    JOBS.waterCarrier.produces!.rate * jobEfficiency(state, 'waterCarrier');
  take(
    'waterCarrier',
    Math.ceil(
      Math.max(
        0,
        (plantWaterUse(state) + wonderDraw('water')) * 1.3 -
          buildingProduction(state, 'water')
      ) / Math.max(1e-9, perCarrier)
    ) + 1
  );
  // Seeds waiting for fertilizer: compost harder until they're planted.
  const fertilizerShort = PLOT_IDS.some(
    (id) =>
      state.plots[id].seeds > 0 &&
      plantCost(state, id).fertilizer! > state.resources.fertilizer
  );
  // Fertilizer the wonder draws, then the rest of the composting share.
  const perComposter =
    JOBS.composter.produces!.rate * jobEfficiency(state, 'composter');
  take(
    'composter',
    Math.ceil((wonderDraw('fertilizer') * 1.2) / Math.max(1e-9, perComposter))
  );
  take('builder', Math.ceil(state.population * BUILDER_SHARE));
  // Defenders in step with the garden: most of the way to full cover.
  const planted = PLOT_IDS.filter((id) => state.plots[id].plants > 0).length;
  take(
    'guardian',
    Math.ceil(planted * EVENT_TUNING.guardiansPerPlot * DEFENDER_COVER)
  );
  take(
    'gardener',
    Math.ceil(planted * EVENT_TUNING.gardenersPerPlot * DEFENDER_COVER)
  );
  // Seeds waiting for water to settle them in: fetch harder too.
  const waterShort = PLOT_IDS.some(
    (id) =>
      state.plots[id].seeds > 0 &&
      plantCost(state, id).water! > state.resources.water
  );
  if (waterShort) take('waterCarrier', Math.ceil(left * 0.35));
  take('composter', Math.ceil(left * (fertilizerShort ? 0.6 : 0.4)));
  take('crystalMiner', Math.ceil(left * 0.6));
  take('gardener', left);
  return jobs;
};

const assignJobs = (start: GameState): GameState => {
  let state = start;
  const want = desiredJobs(state);
  for (const job of JOB_IDS) {
    while (state.jobs[job] > want[job]) {
      const before = state.jobs[job];
      state = act(state, { type: 'ASSIGN_JOB', job, delta: -1 });
      if (state.jobs[job] === before) break;
    }
  }
  for (const job of JOB_IDS) {
    while (state.jobs[job] < want[job]) {
      const before = state.jobs[job];
      state = act(state, { type: 'ASSIGN_JOB', job, delta: 1 });
      if (state.jobs[job] === before) break;
    }
  }
  return state;
};

// ------------------------------------------------------------ shopping

const tryBuild = (
  state: GameState,
  building: BuildingId,
  count = 1
): GameState => {
  if (!availableBuildings(state).includes(building)) return state;
  const cost = buildingCost(state, building);
  if (!canAfford(state, cost) || !canSpend(state, cost.crystalis ?? 0)) {
    return state;
  }
  return act(state, { type: 'BUILD', building, count });
};

const tryUpgrade = (state: GameState, upgrade: UpgradeId): GameState => {
  const def = UPGRADES[upgrade];
  if (!canAfford(state, def.cost) || !canSpend(state, def.cost.crystalis ?? 0))
    return state;
  return act(state, { type: 'BUY_UPGRADE', upgrade });
};

/**
 * Goods that the next plot, or any upgrade on offer, needs more of than
 * storage can hold: the bot builds storage until they fit.
 */
const storageShortfall = (state: GameState): ResourceId[] => {
  const plot = nextLockedPlot(state);
  const wanted: Cost[] = availableUpgrades(state).map(
    (id) => UPGRADES[id].cost
  );
  if (plot) wanted.push(PLOTS[plot].habitatCost);
  const short = new Set<ResourceId>();
  for (const cost of wanted) {
    for (const [id, n] of Object.entries(cost) as [ResourceId, number][]) {
      if (n > resourceCap(state, id)) short.add(id);
    }
  }
  return [...short];
};

/** Room a storage building adds, all goods together. */
const room = (b: BuildingId) =>
  Object.values(BUILDINGS[b].storage ?? {}).reduce((sum, n) => sum + n, 0);

/** Builds whichever of `options` is affordable and cheapest per unit of room. */
const buildCheapest = (state: GameState, options: BuildingId[]) => {
  const perRoom = (b: BuildingId) =>
    buildingCost(state, b).crystalis! / Math.max(1, room(b));
  const open = options
    .filter((b) => availableBuildings(state).includes(b))
    .filter((b) => canAfford(state, buildingCost(state, b)))
    .sort((a, b) => perRoom(a) - perRoom(b));
  if (open.length === 0) return state;
  // Once there are dozens, buy in bulk like a player using ×10 and Max.
  const count = Math.max(1, Math.floor(state.buildings[open[0]] / 5));
  return tryBuild(state, open[0], count);
};

const shop = (start: GameState, deity: DeityId = 'sun'): GameState => {
  let state = start;
  if (hasUpgrade(state, 'shrine') && !state.devotion.deity) {
    state = act(state, { type: 'CHOOSE_DEITY', deity });
  }
  for (let guard = 0; guard < 60; guard++) {
    const before = state;

    for (const plot of PLOT_IDS) {
      while (
        state.plots[plot].unlocked &&
        Math.floor(state.plots[plot].butterflies) >= releaseCost(state, plot)
      ) {
        state = act(state, { type: 'RELEASE', plot });
      }
    }
    // Plant the newest species with seeds waiting, saving fertilizer for it
    // rather than spending it on older, cheaper plants.
    const planting = [...PLOT_IDS]
      .reverse()
      .find((id) => state.plots[id].seeds > 0);
    if (planting && canAfford(state, plantCost(state, planting))) {
      state = act(state, { type: 'PLANT', plot: planting });
    }
    // Older plants still go in when they're pocket change.
    for (const plot of PLOT_IDS) {
      const { fertilizer = 0, water = 0 } = plantCost(state, plot);
      if (
        state.plots[plot].seeds > 0 &&
        fertilizer <= state.resources.fertilizer * 0.02 &&
        water <= state.resources.water * 0.02
      ) {
        state = act(state, { type: 'PLANT', plot });
      }
    }

    const locked = nextLockedPlot(state);
    if (
      locked &&
      isPlotPurchasable(state, locked) &&
      canAfford(state, plotUnlockCost(locked))
    ) {
      state = act(state, { type: 'UNLOCK_PLOT', plot: locked });
    }

    // Base upgrades: buy each once it's cheap relative to the bank.
    for (const id of availableUpgrades(state)) {
      if (!UPGRADES[id].species) {
        state = tryUpgrade(state, id);
      }
    }

    // Keep the garden roomy: expand once it's four-fifths full.
    if (totalKaleidoscopes(state) >= gardenRoom(state) * 0.8) {
      const next = gameReducer(state, { type: 'EXPAND_GARDEN' });
      if (next.gardenExpansions > state.gardenExpansions) state = next;
    }

    // The single best payback among plants, species upgrades and Lenses.
    const best = candidates(state)
      .filter((c) => canSpend(state, c.cost))
      .sort((a, b) => a.cost / a.value - b.cost / b.value)[0];
    if (best) state = best.buy(state);

    // Storage for what the next purchases need.
    const fertNeed = Math.max(
      0,
      ...PLOT_IDS.filter((id) => state.plots[id].unlocked).map(
        (id) => plantCost(state, id).fertilizer!
      )
    );
    // Only once the store is filling: room nobody fills is wasted fertilizer.
    const fertCap = resourceCap(state, 'fertilizer');
    if (
      fertNeed > fertCap * 0.8 &&
      state.resources.fertilizer >= fertCap * 0.7
    ) {
      state = buildCheapest(state, ['compostBin', 'leafSilo']);
    }
    // The same for the water to settle new plants in.
    const waterNeed = Math.max(
      0,
      ...PLOT_IDS.filter((id) => state.plots[id].unlocked).map(
        (id) => plantCost(state, id).water!
      )
    );
    const waterCap = resourceCap(state, 'water');
    if (waterNeed > waterCap * 0.8 && state.resources.water >= waterCap * 0.7) {
      state = buildCheapest(state, ['waterTrough', 'rainBarrel']);
    }
    const short = storageShortfall(state);
    if (short.some((id) => RESOURCES[id].kind !== 'base')) {
      state = tryBuild(state, 'materialShed');
    }
    if (
      short.includes('mushrooms') ||
      hireCost(state).mushrooms! > resourceCap(state, 'mushrooms') * 0.8
    ) {
      state = buildCheapest(state, ['mushroomBasket', 'rootCellar']);
    }

    // Spring Wells water the garden without tying up gnomes, but never
    // with Terra Cotta Pots the next species' habitat needs.
    const nextPlot = nextLockedPlot(state);
    const potsKept = nextPlot ? (PLOTS[nextPlot].habitatCost.clayPots ?? 0) : 0;
    if (
      plantWaterUse(state) > 0 &&
      state.resources.clayPots -
        (buildingCost(state, 'springWell').clayPots ?? 0) >=
        potsKept
    ) {
      state = tryBuild(state, 'springWell');
    }

    // Gnomes: workshops, housing, hiring and jobs.
    if (hasUpgrade(state, 'gnomeVillage')) {
      for (const b of ['gemWorkshop', 'pottingShed', 'potteryKiln'] as const) {
        if (state.buildings[b] < 1 + Math.floor(plotsUnlocked(state) / 6)) {
          state = tryBuild(state, b);
        }
      }
      if (state.population >= housing(state)) {
        // Best value per gnome among the homes it can pay for right now.
        const homes = availableBuildings(state).filter(
          (b) =>
            BUILDINGS[b].housing && canAfford(state, buildingCost(state, b))
        );
        const cheapest = homes.sort(
          (a, b) =>
            buildingCost(state, a).crystalis! / BUILDINGS[a].housing! -
            buildingCost(state, b).crystalis! / BUILDINGS[b].housing!
        )[0];
        if (cheapest) state = tryBuild(state, cheapest);
      }
      if (
        state.population < housing(state) &&
        canAfford(state, hireCost(state)) &&
        canSpend(state, hireCost(state).crystalis!)
      ) {
        state = act(state, { type: 'HIRE_GNOME' });
      }
    }

    if (state === before) break;
  }
  return assignJobs(state);
};

// ---------------------------------------------------------------- runner

const recordMilestones = (
  state: GameState,
  t: number,
  milestones: SimulationResult['milestones']
) => {
  const mark = (m: Milestone, done: boolean) => {
    if (done && milestones[m] === undefined) milestones[m] = t;
  };
  for (const id of PLOT_IDS) mark(`plot:${id}`, state.plots[id].unlocked);
  // Two plots can open in one step, so note every tier reached.
  for (let n = plotsUnlocked(state); n > 0; n--) mark(`tier:${n}`, true);
  mark('gnomeVillage', hasUpgrade(state, 'gnomeVillage'));
  mark('firstGnome', state.population > 0);
  mark(
    'firstRelease',
    PLOT_IDS.some((id) => state.plots[id].kaleidoscopes > 0)
  );
  mark('firstSighting', state.stats.sightingsClicked > 0);
  mark('bank:1e12', state.resources.crystalis >= 1e12);
  mark('bank:1e15', state.resources.crystalis >= 1e15);
  mark('shrine', hasUpgrade(state, 'shrine'));
  mark('wonder', state.devotion.wondersBuilt.length > 0);
};

/** Everything the trader brings that it can pay for, on its best plot. */
const buyRare = (start: GameState): GameState => {
  let state = start;
  if (!state.trader.visit) return state;
  state = act(state, { type: 'BUY_KEEPSAKE' });
  for (const find of state.trader.visit!.finds) {
    const plot = findPlots(state, find).at(-1);
    state = act(state, { type: 'BUY_FIND', find, plot });
  }
  return state;
};

/** One active step: clicks, a tick, a sighting click and shopping. */
const playStep = (start: GameState, dt: number, deity?: DeityId): GameState => {
  let state = start;
  for (const [resource, perSec] of Object.entries(CLICKS_PER_SEC)) {
    // Long steps click in one go; each click's power is the same anyway.
    const clicks = Math.round(perSec * dt);
    for (let i = 0; i < clicks; i++) {
      state = act(state, {
        type: 'MINE',
        resource: resource as keyof typeof CLICKS_PER_SEC,
      });
    }
  }
  state = advanceBy(state, dt, { maxStepSec: dt });
  if (state.sighting.active) state = act(state, { type: 'CLICK_SIGHTING' });
  state = act(state, { type: 'OPEN_MAIL' });
  state = act(state, { type: 'SEND_MONARCHS', way: 'wind' });
  state = buyRare(state);
  if (isGoldenRipe(state)) {
    state = act(state, { type: 'OPEN_GOLDEN' });
    const best = [...PLOT_IDS].sort(
      (a, b) => speciesIncome(state, b) - speciesIncome(state, a)
    )[0];
    state = act(state, { type: 'SPEND_DUST', plot: best });
  }
  return shop(state, deity);
};

export const simulate = (
  seconds: number,
  options: SimulateOptions = {}
): SimulationResult => {
  const { seed = 1, stepSec = 1, schedule, deity, start } = options;
  let state = start ?? createInitialState(seed);
  const milestones: SimulationResult['milestones'] = {};
  let t = 0;
  while (t < seconds) {
    const dayStart = Math.floor(t / DAY) * DAY;
    const intoDay = t - dayStart;
    if (!schedule || intoDay < schedule.activeSec) {
      state = playStep(state, stepSec, deity);
      t += stepSec;
    } else {
      // Away: offline catch-up for up to offlineSec, then nothing.
      const offline = Math.min(schedule.offlineSec, TIMING.maxOfflineSec);
      state = shop(
        advanceBy(state, offline, { events: false, maxStepSec: 10 }),
        deity
      );
      // The golden chrysalis and the Monarchs keep going all day.
      ripenGolden(state, DAY - intoDay - offline);
      fly(state, DAY - intoDay - offline);
      passTrader(state, DAY - intoDay - offline, true);
      t = dayStart + DAY;
    }
    recordMilestones(state, t, milestones);
  }
  return { state, milestones };
};

/** Plot labels by tier, for test names and debugging. */
export const tierLabel = (tier: number) =>
  `${tier}: ${PLOTS[PLOT_IDS[tier - 1]].butterfly}`;
