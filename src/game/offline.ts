// Time passing while you're away: no random events, chrysalises
// overwinter, and a summary of what changed. Used when a save loads, and
// by the dev tools' Skip buttons so they behave the same way.

import {
  BUFFS,
  CHRYSALIS,
  PLOT_IDS,
  RESOURCE_IDS,
  TIMING,
  WONDER,
} from './config';
import { isGoldenRipe, ripenGolden } from './golden';
import { fly, hasArrived } from './journey';
import { placeName } from './journeyRoute';
import { GameState, OfflineSummary } from './state';
import { advanceBy } from './tick';
import { passTrader } from './trader';

/** Runs `elapsed` seconds as time away (capped at TIMING.maxOfflineSec). */
export const catchUp = (state: GameState, seconds: number): GameState => {
  const elapsed = Math.min(TIMING.maxOfflineSec, Math.max(0, seconds));
  if (elapsed <= 0) return state;
  // Away long enough, chrysalises overwinter: they wait, then all open
  // together now that you're back, and set off Mass Emergence.
  const overwinter = elapsed >= CHRYSALIS.overwinterSec;
  let after = advanceBy(state, elapsed, {
    events: false,
    holdChrysalises: overwinter,
  });
  // These keep real time: what the cap leaves out still counts.
  after = { ...after };
  ripenGolden(after, seconds - elapsed);
  fly(after, seconds - elapsed);
  passTrader(after, seconds - elapsed, true);
  const { leg } = after.journey;
  const reached =
    leg && hasArrived(after) && !hasArrived(state)
      ? placeName(leg.to)
      : undefined;
  const ripened = !isGoldenRipe(state) && isGoldenRipe(after);
  let overwintered = 0;
  if (overwinter) {
    const plots = { ...after.plots };
    for (const id of PLOT_IDS) {
      const p = plots[id];
      if (p.chrysalises <= 0) continue;
      overwintered += p.chrysalises;
      plots[id] = {
        ...p,
        butterflies: p.butterflies + p.chrysalises,
        chrysalises: 0,
      };
    }
    if (overwintered >= 1) {
      after = {
        ...after,
        plots,
        stats: {
          ...after.stats,
          butterfliesHatched: after.stats.butterfliesHatched + overwintered,
        },
        buffs: [
          ...after.buffs.filter((b) => b.id !== 'massEmergence'),
          {
            id: 'massEmergence',
            remaining: BUFFS.massEmergence.durationSec,
          },
        ],
      };
    }
  }
  if (elapsed < TIMING.minOfflineReportSec) return after;

  const gained: OfflineSummary['gained'] = {};
  for (const id of RESOURCE_IDS) {
    const diff = after.resources[id] - state.resources[id];
    if (diff >= 1) gained[id] = diff;
  }
  return {
    ...after,
    offlineSummary: {
      seconds: elapsed,
      gained,
      butterfliesHatched:
        after.stats.butterfliesHatched - state.stats.butterfliesHatched,
      gnomesLeft: after.stats.gnomesLeft - state.stats.gnomesLeft,
      wonderBuilt:
        (after.devotion.progress - state.devotion.progress) / WONDER.labor,
      overwintered,
      goldenRipe: ripened,
      monarchsReached: reached,
      traderCame: after.trader.visit !== null && state.trader.visit === null,
    },
  };
};
