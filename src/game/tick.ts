// The one place time passes.

import {
  BASE_RESOURCE_IDS,
  DEITY_KINDS,
  GNOME_UPKEEP,
  RESOURCES,
  WONDER,
  GROWTH,
  JOBS,
  CHRYSALIS,
  JOB_IDS,
  MARKET,
  PLOT_IDS,
  ResourceId,
  TIMING,
  TRADE_GOODS,
} from './config';
import { checkAchievements } from './achievements';
import { wrapClock } from './daynight';
import { updateEvents } from './events';
import { updateSighting } from './sightings';
import { growCaterpillars, hatched, refine } from './formulas';
import { pushLog } from './log';
import { ripenGolden } from './golden';
import { fly } from './journey';
import { Rng } from './rng';
import { passTrader } from './trader';
import {
  buildingProduction,
  caterpillarSpawnPerPlant,
  emergeRate,
  gardenIncome,
  gnomeUpkeep,
  grossProduction,
  hasUpgrade,
  hatchRate,
  jobProduction,
  jobRawDrop,
  marketGoods,
  modified,
  nectarIncome,
  plantWaterUse,
  refineCapacity,
  resourceCap,
  unemployed,
  wonderLaborRate,
} from './selectors';
import { DEITIES } from './deities';
import { GameState, TraderOrder, fedHunger } from './state';

export interface AdvanceOptions {
  /** Random events and rare sightings are skipped during offline catch-up,
   *  which also uses the average of day and night. */
  events?: boolean;
  /** Largest step for `advanceBy`; the pacing bot uses coarser steps. */
  maxStepSec?: number;
  /** Chrysalises wait instead of opening (overwintering while away). */
  holdChrysalises?: boolean;
}

/** Copies the parts of state a tick mutates. */
export const cloneForTick = (state: GameState): GameState => ({
  ...state,
  resources: { ...state.resources },
  plots: Object.fromEntries(
    Object.entries(state.plots).map(([id, plot]) => [id, { ...plot }])
  ) as GameState['plots'],
  stats: { ...state.stats },
});

/** Adds up to the storage cap; returns the amount actually added. */
export const addCapped = (
  state: GameState,
  id: ResourceId,
  amount: number
): number => {
  if (amount <= 0) return 0;
  const room = Math.max(0, resourceCap(state, id) - state.resources[id]);
  if (amount < room) {
    state.resources[id] += amount;
    return amount;
  }
  // Exactly the cap: adding the room can land a hair under, and show as one
  // less.
  if (room > 0) state.resources[id] = resourceCap(state, id);
  return room;
};

/** What was made this step but didn't fit in its store. */
type Spill = Partial<Record<ResourceId, number>>;

/** Adds up to the cap, keeping note of the rest; returns what fitted. */
const addNoting = (
  state: GameState,
  id: ResourceId,
  amount: number,
  spill: Spill
): number => {
  const added = addCapped(state, id, amount);
  spill[id] = (spill[id] ?? 0) + Math.max(0, amount - added);
  return added;
};

/**
 * Making and using happen at once, so what didn't fit a full store replaces
 * what was used this step. Otherwise a full store would always sit a little
 * under its cap.
 */
const settleSpill = (state: GameState, spill: Spill) => {
  for (const [id, amount] of Object.entries(spill) as [ResourceId, number][]) {
    const added = addCapped(state, id, amount);
    if (id === 'mushrooms') state.stats.mushroomsForaged += added;
  }
};

/**
 * One hungry gnome leaves: an idle one if there is one, else a worker from
 * the busiest job. The last Forager always stays.
 */
const gnomeLeaves = (state: GameState): boolean => {
  if (state.population <= 0) return false;
  if (unemployed(state) === 0) {
    const job = [...JOB_IDS]
      .filter((j) => state.jobs[j] > (j === 'forager' ? 1 : 0))
      .sort((a, b) => state.jobs[b] - state.jobs[a])[0];
    if (!job) return false;
    state.jobs = { ...state.jobs, [job]: state.jobs[job] - 1 };
  }
  state.population -= 1;
  state.stats.gnomesLeft += 1;
  pushLog(state, 'warning', 'A hungry gnome packed up and left the village.');
  return true;
};

/**
 * Gnomes eat Mushrooms (see GNOME_UPKEEP). When the pantry runs short they
 * get unhappy at once, and after the grace period start leaving.
 */
export const applyGnomeUpkeep = (state: GameState, dt: number) => {
  if (dt <= 0) return;
  const need = gnomeUpkeep(state) * dt;
  const eaten = Math.min(need, state.resources[GNOME_UPKEEP.resource]);
  state.resources[GNOME_UPKEEP.resource] -= eaten;

  if (need <= 0 || eaten >= need - 1e-9) {
    if (state.hunger.starving) {
      pushLog(state, 'info', 'Your gnomes are fed again.');
    }
    if (state.hunger.starving || state.hunger.seconds > 0) {
      state.hunger = fedHunger();
    }
    return;
  }

  if (!state.hunger.starving) {
    pushLog(
      state,
      'warning',
      'Your gnomes are hungry! Gather mushrooms or assign Foragers.'
    );
  }
  const seconds = state.hunger.seconds + dt;
  let leaveTimer = state.hunger.leaveTimer;
  if (seconds > GNOME_UPKEEP.graceSec) {
    leaveTimer += Math.min(dt, seconds - GNOME_UPKEEP.graceSec);
    while (leaveTimer >= GNOME_UPKEEP.leaveEverySec) {
      leaveTimer -= GNOME_UPKEEP.leaveEverySec;
      if (!gnomeLeaves(state)) break;
    }
  }
  state.hunger = { starving: true, seconds, leaveTimer };
};

/** A stalled wonder waits until this many seconds of material are stored. */
const RESUME_SEC = 30;

/**
 * Builders turn labor into your deity's wonder, using up its materials in
 * step: each 1% of labor uses 1% of every material. They only build as far
 * as stores allow, and say which material held them up.
 */
export const buildWonder = (state: GameState, dt: number) => {
  const devotion = state.devotion;
  if (!devotion.deity || devotion.complete || dt <= 0) return;
  const rate = wonderLaborRate(state);
  const want = Math.min(rate * dt, WONDER.labor - devotion.progress);
  if (want <= 0) return;

  const materials = Object.entries(DEITY_KINDS[devotion.deity].materials) as [
    ResourceId,
    number,
  ][];
  let share = 1;
  let short: ResourceId | null = null;
  for (const [id, total] of materials) {
    const need = (total * want) / WONDER.labor;
    if (need > state.resources[id] && state.resources[id] / need < share) {
      share = state.resources[id] / need;
      short = id;
    }
  }
  const labor = want * share;
  const delivered = { ...devotion.delivered };
  for (const [id, total] of materials) {
    const used = Math.min(state.resources[id], (total * labor) / WONDER.labor);
    state.resources[id] -= used;
    delivered[id] = (delivered[id] ?? 0) + used;
  }

  // Stay "waiting" until the short material has piled up a little, so a
  // trickle of supply doesn't flip the warning on and off every tick.
  let stalled = devotion.stalled;
  if (short && !stalled) {
    stalled = short;
    pushLog(
      state,
      'warning',
      `Builders are waiting for ${RESOURCES[short].label}.`
    );
  } else if (stalled && !short) {
    const total = DEITY_KINDS[devotion.deity].materials[stalled] ?? 0;
    const perSec = (total * rate) / WONDER.labor;
    if (state.resources[stalled] >= perSec * RESUME_SEC) stalled = null;
  }

  const progress = devotion.progress + labor;
  const complete = progress >= WONDER.labor - 1e-6;
  state.devotion = {
    ...devotion,
    progress: complete ? WONDER.labor : progress,
    delivered,
    stalled: complete ? null : stalled,
    complete,
    wondersBuilt:
      complete && !devotion.wondersBuilt.includes(devotion.deity)
        ? [...devotion.wondersBuilt, devotion.deity]
        : devotion.wondersBuilt,
  };
  if (complete) {
    const deity = DEITIES[devotion.deity];
    state.jobs = { ...state.jobs, builder: 0 };
    pushLog(
      state,
      'event',
      `The ${deity.wonder} is complete! ${deity.name} offers the ${deity.gift}.`
    );
  }
};

/** Buildings that make resources on their own (Spring Wells). */
const runBuildings = (state: GameState, dt: number, spill: Spill) => {
  for (const id of BASE_RESOURCE_IDS) {
    const made = buildingProduction(state, id);
    if (made > 0) addNoting(state, id, made * dt, spill);
  }
};

const runJobs = (state: GameState, dt: number, spill: Spill) => {
  for (const job of JOB_IDS) {
    const def = JOBS[job];
    if (state.jobs[job] === 0) continue;
    if (def.produces) {
      const made = addNoting(
        state,
        def.produces.resource,
        jobProduction(state, job) * dt,
        spill
      );
      if (def.produces.resource === 'crystalis') {
        state.stats.crystalisEarned += made;
      }
      if (def.produces.resource === 'mushrooms') {
        state.stats.mushroomsForaged += made;
      }
    }
    if (def.rawDrop) {
      addNoting(
        state,
        def.rawDrop.resource,
        jobRawDrop(state, job) * dt,
        spill
      );
    }
    if (def.refines) {
      const { from, to, ratio } = def.refines;
      const { used, made } = refine({
        workers: 1,
        ratePerWorker: refineCapacity(state, job),
        ratio,
        rawAvailable: state.resources[from],
        refinedRoom: Math.max(0, resourceCap(state, to) - state.resources[to]),
        dt,
      });
      state.resources[from] -= used;
      state.resources[to] += made;
    }
  }
};

/** Plants drink first; returns the share of their water need that was met. */
const waterPlants = (state: GameState, dt: number): number => {
  const need = plantWaterUse(state) * dt;
  if (need <= 0) return 1;
  const drunk = Math.min(need, state.resources.water);
  state.resources.water -= drunk;
  const factor = drunk / need;
  if (factor < 1 && !state.dry) {
    state.dry = true;
    pushLog(
      state,
      'warning',
      'Your plots are dry: caterpillars stopped growing. Get more water!'
    );
  } else if (factor >= 1 && state.dry) {
    state.dry = false;
  }
  return factor;
};

const growPlots = (
  state: GameState,
  dt: number,
  waterFactor: number,
  rng: Rng,
  hold = false
) => {
  const capPerPlant = modified(
    state,
    'caterpillarCapPerPlant',
    GROWTH.caterpillarCapPerPlant
  );
  for (const id of PLOT_IDS) {
    const plot = state.plots[id];
    if (!plot.unlocked || plot.plants === 0) continue;
    const spawn = caterpillarSpawnPerPlant(state, id);
    const hatch = hatchRate(state, id);
    const jitter = 1 + GROWTH.jitter * (2 * rng.next() - 1);
    plot.caterpillars = growCaterpillars(
      plot.caterpillars,
      plot.plants,
      spawn * waterFactor * jitter,
      capPerPlant,
      dt
    );
    // Caterpillars pupate into chrysalises, which later open.
    const pupated = hatched(plot.caterpillars, hatch, dt);
    plot.caterpillars -= pupated;
    plot.chrysalises += pupated;
  }
  for (const id of PLOT_IDS) {
    const plot = state.plots[id];
    if (!plot.unlocked) continue;
    if (!hold) {
      const opened = hatched(plot.chrysalises, emergeRate(state, id), dt);
      plot.chrysalises -= opened;
      plot.butterflies += opened;
      state.stats.butterfliesHatched += opened;
    }
    // One more is ready to click open every CHRYSALIS.readySec. The last a
    // plot has room for waits at 0.
    if (plot.readyIn <= 0 && plot.ready < CHRYSALIS.maxReady - 1) {
      plot.ready += 1;
      plot.readyIn = CHRYSALIS.readySec;
    }
    if (plot.chrysalises >= 1) plot.readyIn = Math.max(0, plot.readyIn - dt);
    else if (plot.readyIn > 0) plot.readyIn = CHRYSALIS.readySec;
  }
};

/** One step of at most a second or so. Prefer `advanceBy` for longer spans. */
export const advance = (
  state: GameState,
  dt: number,
  options: AdvanceOptions = {}
): GameState => {
  if (dt <= 0) return state;
  const next = cloneForTick(state);
  const rng = new Rng(next.rngSeed);
  const live = options.events ?? true;
  // Away, day and night even out, so it doesn't matter when you left.
  next.averageLight = !live;

  const spill: Spill = {};
  // Before the workshops, so they can refill what it uses.
  buildWonder(next, dt);
  runJobs(next, dt, spill);
  runBuildings(next, dt, spill);
  applyGnomeUpkeep(next, dt);
  growPlots(next, dt, waterPlants(next, dt), rng, options.holdChrysalises);
  settleSpill(next, spill);
  next.stats.crystalisEarned += addCapped(
    next,
    'crystalis',
    gardenIncome(next) * dt
  );
  updateEvents(next, dt, rng, live);
  updateMarket(next, dt, rng);
  updateSighting(next, dt, rng, live);
  next.stats.timePlayed += dt;
  // What follows rolls its own luck from here.
  next.rngSeed = rng.seed;
  ripenGolden(next, dt);
  fly(next, dt);
  passTrader(next, dt, !live);
  checkAchievements(next);
  next.averageLight = false;
  next.clock = wrapClock(next.clock + dt);

  return next;
};

/** The trader asks for a couple of minutes' worth of something you make. */
export const newOrder = (state: GameState, rng: Rng): TraderOrder | null => {
  const { sec, min, capShare, rewardSec } = MARKET.order;
  const made = marketGoods(state).filter((g) => grossProduction(state, g) > 0);
  if (made.length === 0) return null;
  const good = made[Math.floor(rng.next() * made.length)];
  return {
    good,
    amount: Math.ceil(
      Math.min(
        Math.max(min, sec * grossProduction(state, good)),
        capShare * resourceCap(state, good)
      )
    ),
    reward: rewardSec * nectarIncome(state),
  };
};

/**
 * The trader restocks toward full, and every MARKET.shiftSec each price
 * takes a small random step, staying within 1 ± MARKET.drift, and the
 * trader posts a new order.
 */
const updateMarket = (state: GameState, dt: number, rng: Rng) => {
  if (!hasUpgrade(state, 'tradingPost')) return;
  const market = {
    ...state.market,
    drift: { ...state.market.drift },
    stock: { ...state.market.stock },
  };
  for (const g of TRADE_GOODS) {
    market.stock[g] = Math.min(1, market.stock[g] + dt / MARKET.restockSec);
  }
  market.purse = Math.min(1, market.purse + dt / MARKET.purseRestockSec);
  market.nextShift -= dt;
  while (market.nextShift <= 0) {
    for (const g of TRADE_GOODS) {
      const step = (2 * rng.next() - 1) * MARKET.driftStep;
      market.drift[g] = Math.min(
        1 + MARKET.drift,
        Math.max(1 - MARKET.drift, market.drift[g] + step)
      );
    }
    market.order = newOrder(state, rng);
    market.nextShift += MARKET.shiftSec;
  }
  state.market = market;
};

/** Advances `seconds` in steps no larger than TIMING.maxStepSec. */
export const advanceBy = (
  state: GameState,
  seconds: number,
  options: AdvanceOptions = {}
): GameState => {
  let next = state;
  let left = seconds;
  while (left > 1e-9) {
    const dt = Math.min(options.maxStepSec ?? TIMING.maxStepSec, left);
    next = advance(next, dt, options);
    left -= dt;
  }
  return next;
};
