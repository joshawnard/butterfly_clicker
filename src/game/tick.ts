// The one place time passes.

import {
  GNOME_UPKEEP,
  GROWTH,
  JOBS,
  JOB_IDS,
  PLOT_IDS,
  ResourceId,
  TIMING,
} from './config';
import { checkAchievements } from './achievements';
import { updateEvents } from './events';
import { updateSighting } from './sightings';
import { growCaterpillars, hatched, refine } from './formulas';
import { pushLog } from './log';
import { Rng } from './rng';
import {
  caterpillarSpawnPerPlant,
  gardenIncome,
  hatchRate,
  jobProduction,
  jobRawDrop,
  modified,
  plantWaterUse,
  refineCapacity,
  resourceCap,
} from './selectors';
import { GameState } from './state';

export interface AdvanceOptions {
  /** Random events and rare sightings are skipped during offline catch-up. */
  events?: boolean;
  /** Largest step for `advanceBy`; the pacing bot uses coarser steps. */
  maxStepSec?: number;
}

/** Copies the parts of state a tick mutates. */
const cloneForTick = (state: GameState): GameState => ({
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
  const added = Math.min(amount, room);
  state.resources[id] += added;
  return added;
};

/**
 * Placeholder for gnome upkeep (see GNOME_UPKEEP in config.ts). Gnomes cost
 * nothing to keep for now.
 */
export const applyGnomeUpkeep = (state: GameState, dt: number) => {
  if (!GNOME_UPKEEP.enabled || state.population === 0 || dt <= 0) return;
  // FUTURE: subtract population × perGnomePerSec × dt of GNOME_UPKEEP.resource
  // here, then handle running out (happiness drop, gnomes leaving after
  // graceSec).
};

const runJobs = (state: GameState, dt: number) => {
  for (const job of JOB_IDS) {
    const def = JOBS[job];
    if (state.jobs[job] === 0) continue;
    if (def.produces) {
      const made = addCapped(
        state,
        def.produces.resource,
        jobProduction(state, job) * dt
      );
      if (def.produces.resource === 'crystalis') {
        state.stats.crystalisEarned += made;
      }
    }
    if (def.rawDrop) {
      addCapped(state, def.rawDrop.resource, jobRawDrop(state, job) * dt);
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
  rng: Rng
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
    const newButterflies = hatched(plot.caterpillars, hatch, dt);
    plot.caterpillars -= newButterflies;
    plot.butterflies += newButterflies;
    state.stats.butterfliesHatched += newButterflies;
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

  runJobs(next, dt);
  applyGnomeUpkeep(next, dt);
  growPlots(next, dt, waterPlants(next, dt), rng);
  next.stats.crystalisEarned += addCapped(
    next,
    'crystalis',
    gardenIncome(next) * dt
  );
  updateEvents(next, dt, rng, options.events ?? true);
  updateSighting(next, dt, rng, options.events ?? true);
  next.stats.timePlayed += dt;
  checkAchievements(next);

  next.rngSeed = rng.seed;
  return next;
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
