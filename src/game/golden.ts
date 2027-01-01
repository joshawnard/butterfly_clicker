// The golden chrysalis: how it ripens, what comes out and what gold dust buys.

import { GOLDEN, PLOTS, PLOT_IDS, PlotId } from './config';
import { pushLog, withLog } from './log';
import { Rng } from './rng';
import { totalKaleidoscopes } from './selectors';
import { GameState } from './state';

/** It first forms once you've released a group; after that there's always one. */
export const goldenStarted = (state: GameState): boolean =>
  state.golden.opened > 0 ||
  state.seasons.count > 0 ||
  totalKaleidoscopes(state) > 0;

export const isGoldenRipe = (state: GameState): boolean =>
  state.golden.ripeness >= GOLDEN.ripeSec;

/**
 * Ripens it by this many seconds (mutates a state you own). Returns whether
 * that made it ripe.
 */
export const ripenGolden = (state: GameState, seconds: number): boolean => {
  if (seconds <= 0 || isGoldenRipe(state) || !goldenStarted(state))
    return false;
  state.golden = {
    ...state.golden,
    ripeness: Math.min(GOLDEN.ripeSec, state.golden.ripeness + seconds),
  };
  if (!isGoldenRipe(state)) return false;
  pushLog(state, 'event', 'The golden chrysalis is ripe! Open it on the oak.');
  return true;
};

/** Species that might be inside: any you've found, in this season or before. */
export const goldenSpecies = (state: GameState): PlotId[] =>
  PLOT_IDS.filter((id) => state.seasons.count > 0 || state.plots[id].unlocked);

const levelUp = (state: GameState, plot: PlotId) => ({
  ...state.golden.levels,
  [plot]: (state.golden.levels[plot] ?? 0) + 1,
});

const percent = (level: number) => Math.round(level * GOLDEN.levelBonus * 100);

/** Opens it once it's ripe: a random species gains a level for good. */
export const openGolden = (state: GameState): GameState => {
  const species = goldenSpecies(state);
  if (!isGoldenRipe(state) || species.length === 0) return state;
  const rng = new Rng(state.rngSeed);
  const plot = species[Math.floor(rng.next() * species.length)];
  const levels = levelUp(state, plot);
  return withLog(
    {
      ...state,
      rngSeed: rng.seed,
      golden: {
        ripeness: 0,
        levels,
        dust: state.golden.dust + GOLDEN.dustEach,
        opened: state.golden.opened + 1,
        reveal: plot,
      },
    },
    'event',
    `A golden ${PLOTS[plot].butterfly}! Level ${levels[plot]}: +${percent(levels[plot]!)}% income and faster hatching, forever.`
  );
};

/** Spends gold dust on a level for a species you choose. */
export const spendDust = (state: GameState, plot: PlotId): GameState => {
  if (
    state.golden.dust < GOLDEN.dustPerLevel ||
    !goldenSpecies(state).includes(plot)
  )
    return state;
  const levels = levelUp(state, plot);
  return withLog(
    {
      ...state,
      golden: {
        ...state.golden,
        levels,
        dust: state.golden.dust - GOLDEN.dustPerLevel,
      },
    },
    'event',
    `Gold dust raised the ${PLOTS[plot].butterfly} to golden level ${levels[plot]}.`
  );
};
