// A scripted player for balance tests. It clicks a few times a second and
// makes simple greedy purchases, recording when milestones happen.

import { BuildingId, JobId, PLOT_IDS, PlotId } from './config';
import { GameAction, gameReducer } from './reducer';
import {
  availableBuildings,
  buildingCost,
  canAfford,
  hasUpgrade,
  hireCost,
  housing,
  isPlotPurchasable,
  plantCost,
  plotUnlockCost,
  releaseCost,
  seedCost,
  unemployed,
} from './selectors';
import { GameState, createInitialState } from './state';

export type Milestone =
  `plot:${PlotId}` | 'gnomeVillage' | 'firstGnome' | 'firstRelease';

export interface SimulationResult {
  state: GameState;
  milestones: Partial<Record<Milestone, number>>;
}

const CLICKS_PER_SEC = { crystalis: 3, fertilizer: 1, water: 1 };

/** Jobs the bot fills, in rotation. */
const JOB_ROTATION: JobId[] = [
  'composter',
  'waterCarrier',
  'crystalMiner',
  'gardener',
];

const next = (state: GameState, action: GameAction) =>
  gameReducer(state, action);

const newestPlot = (state: GameState): PlotId | undefined =>
  [...PLOT_IDS].reverse().find((id) => state.plots[id].unlocked);

const nextLockedPlot = (state: GameState): PlotId | undefined =>
  PLOT_IDS.find((id) => !state.plots[id].unlocked);

/** Crystalis the bot keeps in reserve for the next plot. */
const savingFor = (state: GameState): number => {
  const plot = nextLockedPlot(state);
  return plot ? plotUnlockCost(plot).crystalis! * 0.5 : 0;
};

const spendable = (state: GameState, crystalis: number) =>
  state.resources.crystalis - crystalis >= savingFor(state);

const shop = (start: GameState): GameState => {
  let state = start;
  for (let guard = 0; guard < 50; guard++) {
    const before = state;

    for (const plot of PLOT_IDS) {
      while (
        state.plots[plot].unlocked &&
        Math.floor(state.plots[plot].butterflies) >= releaseCost(state, plot)
      ) {
        state = next(state, { type: 'RELEASE', plot });
      }
    }

    const locked = nextLockedPlot(state);
    if (
      locked &&
      isPlotPurchasable(state, locked) &&
      canAfford(state, plotUnlockCost(locked))
    ) {
      state = next(state, { type: 'UNLOCK_PLOT', plot: locked });
    }

    // Storage when the next plot costs more than we can hold.
    if (
      locked &&
      plotUnlockCost(locked).crystalis! > state.resources.crystalis
    ) {
      const storage: BuildingId[] = [
        'crystalVault',
        'compostBin',
        'waterTrough',
      ];
      for (const b of storage) {
        if (
          availableBuildings(state).includes(b) &&
          canAfford(state, buildingCost(state, b)) &&
          state.resources.crystalis >=
            0.9 * 1000 * (1 + state.buildings.crystalVault)
        ) {
          state = next(state, { type: 'BUILD', building: b });
        }
      }
    }

    const plot = newestPlot(state);
    if (plot) {
      if (
        state.plots[plot].seeds === 0 &&
        canAfford(state, seedCost(state, plot)) &&
        spendable(state, seedCost(state, plot).crystalis!)
      ) {
        state = next(state, { type: 'BUY_SEED', plot });
      }
      if (
        state.plots[plot].seeds > 0 &&
        canAfford(state, plantCost(state, plot))
      ) {
        state = next(state, { type: 'PLANT', plot });
      }
    }

    if (
      !hasUpgrade(state, 'gnomeVillage') &&
      state.plots.fennel.unlocked &&
      canAfford(state, { crystalis: 500 })
    ) {
      state = next(state, { type: 'BUY_UPGRADE', upgrade: 'gnomeVillage' });
    }

    if (hasUpgrade(state, 'gnomeVillage')) {
      if (
        state.population >= housing(state) &&
        canAfford(state, buildingCost(state, 'gnomeHut')) &&
        spendable(state, buildingCost(state, 'gnomeHut').crystalis!)
      ) {
        state = next(state, { type: 'BUILD', building: 'gnomeHut' });
      }
      if (
        state.population < housing(state) &&
        canAfford(state, hireCost(state)) &&
        spendable(state, hireCost(state).crystalis!)
      ) {
        state = next(state, { type: 'HIRE_GNOME' });
      }
      while (unemployed(state) > 0) {
        const job = JOB_ROTATION[state.population % JOB_ROTATION.length];
        state = next(state, { type: 'ASSIGN_JOB', job, delta: 1 });
        if (unemployed(state) > 0) {
          state = next(state, {
            type: 'ASSIGN_JOB',
            job: 'composter',
            delta: 1,
          });
        }
      }
    }

    if (state === before) break;
  }
  return state;
};

const recordMilestones = (
  state: GameState,
  t: number,
  milestones: SimulationResult['milestones']
) => {
  const mark = (m: Milestone, done: boolean) => {
    if (done && milestones[m] === undefined) milestones[m] = t;
  };
  for (const id of PLOT_IDS) mark(`plot:${id}`, state.plots[id].unlocked);
  mark('gnomeVillage', hasUpgrade(state, 'gnomeVillage'));
  mark('firstGnome', state.population > 0);
  mark(
    'firstRelease',
    PLOT_IDS.some((id) => state.plots[id].kaleidoscopes > 0)
  );
};

export const simulate = (seconds: number, seed = 1): SimulationResult => {
  let state = createInitialState(seed);
  const milestones: SimulationResult['milestones'] = {};
  for (let t = 1; t <= seconds; t++) {
    for (const [resource, n] of Object.entries(CLICKS_PER_SEC)) {
      for (let i = 0; i < n; i++) {
        state = next(state, {
          type: 'MINE',
          resource: resource as keyof typeof CLICKS_PER_SEC,
        });
      }
    }
    state = next(state, { type: 'TICK', dt: 1 });
    state = shop(state);
    recordMilestones(state, t, milestones);
  }
  return { state, milestones };
};
