// Rare sightings: every few minutes a rare butterfly appears somewhere on
// the screen; clicking it in time gives a windfall or a
// short buff.

import {
  BUFFS,
  BuffId,
  SIGHTING,
  SIGHTING_OUTCOMES,
  SightingOutcome,
} from './config';
import { formatNumber } from './format';
import { pushLog } from './log';
import { Rng } from './rng';
import {
  clickPower,
  plotsUnlocked,
  resourceRates,
  sightingDelayRange,
  sightingDuration,
} from './selectors';
import { GameState } from './state';

export const nextSightingDelay = (state: GameState, roll: number): number => {
  const [min, max] = sightingDelayRange(state);
  return min + (max - min) * roll;
};

/** Weighted pick; `roll` is in [0, 1). */
export const pickOutcome = (roll: number): SightingOutcome => {
  const total = SIGHTING_OUTCOMES.reduce((sum, o) => sum + o.weight, 0);
  let target = roll * total;
  for (const outcome of SIGHTING_OUTCOMES) {
    target -= outcome.weight;
    if (target < 0) return outcome.id;
  }
  return SIGHTING_OUTCOMES[SIGHTING_OUTCOMES.length - 1].id;
};

/** Lucky Find: 15% of the bank, at most 15 minutes of income. */
export const luckyFindAmount = (state: GameState): number =>
  Math.max(
    Math.min(
      state.resources.crystalis * SIGHTING.luckyBankShare,
      resourceRates(state).crystalis * SIGHTING.luckyIncomeSec
    ),
    clickPower(state) * SIGHTING.luckyMinClicks
  );

const between = ([lo, hi]: number[], roll: number) => lo + (hi - lo) * roll;

const addBuff = (state: GameState, id: BuffId) => {
  state.buffs = [
    ...state.buffs.filter((b) => b.id !== id),
    { id, remaining: BUFFS[id].durationSec },
  ];
};

/** Puts a sighting on screen (mutates); `outcome` fixes what it gives. */
export const showSighting = (
  state: GameState,
  rng: Rng,
  outcome?: SightingOutcome
) => {
  state.sighting = {
    timer: nextSightingDelay(state, rng.next()),
    active: {
      remaining: sightingDuration(state),
      x: between(SIGHTING.area.x, rng.next()),
      y: between(SIGHTING.area.y, rng.next()),
      ...(outcome && { outcome }),
    },
  };
};

/**
 * Counts down buffs and the sighting on screen, and maybe spawns a new one
 * (mutates). No new sightings while offline: they need someone to click.
 */
export const updateSighting = (
  state: GameState,
  dt: number,
  rng: Rng,
  allowNew = true
) => {
  if (state.buffs.length > 0) {
    state.buffs = state.buffs
      .map((b) => ({ ...b, remaining: b.remaining - dt }))
      .filter((b) => b.remaining > 0);
  }
  const { active, timer } = state.sighting;
  if (active) {
    const remaining = active.remaining - dt;
    state.sighting = {
      timer,
      active: remaining > 0 ? { ...active, remaining } : null,
    };
    return;
  }
  if (!allowNew || plotsUnlocked(state) < 1) return;
  const left = timer - dt;
  if (left > 0) {
    state.sighting = { timer: left, active: null };
    return;
  }
  showSighting(state, rng);
};

/** Resolves a click on the sighting on screen (returns a new state). */
export const clickSighting = (state: GameState): GameState => {
  if (!state.sighting.active) return state;
  const rng = new Rng(state.rngSeed);
  const next: GameState = {
    ...state,
    resources: { ...state.resources },
    stats: {
      ...state.stats,
      sightingsClicked: state.stats.sightingsClicked + 1,
    },
    sighting: { ...state.sighting, active: null },
  };
  const outcome = state.sighting.active.outcome ?? pickOutcome(rng.next());
  next.rngSeed = rng.seed;
  if (outcome === 'luckyFind') {
    const amount = luckyFindAmount(state);
    next.resources.crystalis += amount;
    next.stats.crystalisEarned += amount;
    pushLog(
      next,
      'event',
      `✨ Rare sighting! Lucky Find: +${formatNumber(amount)} Nectar.`
    );
  } else {
    addBuff(next, outcome);
    const buff = BUFFS[outcome];
    pushLog(
      next,
      'event',
      `✨ Rare sighting! ${buff.label}: ${buff.description} for ${buff.durationSec}s.`
    );
  }
  return next;
};
