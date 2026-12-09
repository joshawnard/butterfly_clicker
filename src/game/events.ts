// CivClicker-style random events: raids and windfalls rolled on a timer.

import {
  EVENTS,
  EVENT_IDS,
  EVENT_ROLL,
  EVENT_TUNING,
  EventId,
  PLOT_IDS,
} from './config';
import { formatNumber } from './format';
import { pushLog } from './log';
import { Rng } from './rng';
import {
  plotsUnlocked,
  resourceCap,
  resourceRates,
  totalKaleidoscopes,
} from './selectors';
import { GameState } from './state';

const sumPlots = (state: GameState, key: 'caterpillars' | 'butterflies') =>
  PLOT_IDS.reduce((sum, id) => sum + state.plots[id][key], 0);

const scalePlots = (
  state: GameState,
  key: 'caterpillars' | 'butterflies',
  keep: number
) => {
  for (const id of PLOT_IDS) {
    state.plots[id] = {
      ...state.plots[id],
      [key]: state.plots[id][key] * keep,
    };
  }
};

const addUpToCap = (
  state: GameState,
  id: 'crystalis' | 'water',
  amount: number
) => {
  const room = Math.max(0, resourceCap(state, id) - state.resources[id]);
  const added = Math.min(amount, room);
  state.resources = { ...state.resources, [id]: state.resources[id] + added };
  return added;
};

export const EVENT_ELIGIBLE: Record<EventId, (s: GameState) => boolean> = {
  aphids: (s) => sumPlots(s, 'caterpillars') >= 1,
  rainstorm: (s) => plotsUnlocked(s) >= 1,
  waspRaid: (s) => sumPlots(s, 'butterflies') >= 1,
  festival: (s) => totalKaleidoscopes(s) >= 1,
  crystalVein: () => true,
};

/** Share of a raid's damage that gets through, after defenders. */
export const aphidShare = (gardeners: number) =>
  Math.max(
    EVENT_TUNING.aphidMinShare,
    1 - EVENT_TUNING.aphidGardenerReduction * gardeners
  );

export const waspShare = (guardians: number) =>
  Math.max(0, 1 - EVENT_TUNING.waspGuardianReduction * guardians);

/** Applies an event's immediate effect and logs it (mutates). */
export const applyEvent = (state: GameState, id: EventId) => {
  switch (id) {
    case 'aphids': {
      const loss = EVENT_TUNING.aphidLoss * aphidShare(state.jobs.gardener);
      const before = sumPlots(state, 'caterpillars');
      scalePlots(state, 'caterpillars', 1 - loss);
      const eaten = before - sumPlots(state, 'caterpillars');
      pushLog(
        state,
        'event',
        `🐛 Aphids swarmed the plots and ate ${formatNumber(eaten)} caterpillars.` +
          (state.jobs.gardener > 0 ? ' Your gardeners drove some off.' : '')
      );
      break;
    }
    case 'rainstorm': {
      const added = addUpToCap(state, 'water', EVENT_TUNING.rainstormWater);
      pushLog(
        state,
        'event',
        `🌧️ A rainstorm filled your stores with ${formatNumber(added)} water.`
      );
      break;
    }
    case 'waspRaid': {
      const loss = EVENT_TUNING.waspLoss * waspShare(state.jobs.guardian);
      const before = sumPlots(state, 'butterflies');
      scalePlots(state, 'butterflies', 1 - loss);
      const lost = before - sumPlots(state, 'butterflies');
      pushLog(
        state,
        'event',
        lost >= 1
          ? `🐝 Wasps raided the plots and carried off ${formatNumber(lost)} butterflies.`
          : '🐝 Wasps raided the plots, but your guardians drove them off.'
      );
      break;
    }
    case 'festival': {
      const duration = EVENTS.festival.durationSec ?? 0;
      state.events = {
        ...state.events,
        active: [...state.events.active, { id, remaining: duration }],
      };
      pushLog(
        state,
        'event',
        `🎉 Butterfly festival! Garden income +50% for ${duration}s.`
      );
      break;
    }
    case 'crystalVein': {
      const amount = Math.max(
        EVENT_TUNING.crystalVeinMinimum,
        resourceRates(state).crystalis * EVENT_TUNING.crystalVeinSeconds
      );
      const added = addUpToCap(state, 'crystalis', amount);
      pushLog(
        state,
        'event',
        `💎 Your gnomes struck a crystal vein: +${formatNumber(added)} Crystalis.`
      );
      break;
    }
  }
  state.stats = { ...state.stats, eventsSeen: state.stats.eventsSeen + 1 };
  state.events = {
    ...state.events,
    cooldowns: { ...state.events.cooldowns, [id]: EVENTS[id].cooldownSec },
  };
};

export const eligibleEvents = (state: GameState): EventId[] =>
  EVENT_IDS.filter(
    (id) =>
      (state.events.cooldowns[id] ?? 0) <= 0 &&
      !state.events.active.some((a) => a.id === id) &&
      EVENT_ELIGIBLE[id](state)
  );

/** Weighted pick; `roll` is in [0, 1). */
export const pickEvent = (ids: EventId[], roll: number): EventId => {
  const total = ids.reduce((sum, id) => sum + EVENTS[id].weight, 0);
  let target = roll * total;
  for (const id of ids) {
    target -= EVENTS[id].weight;
    if (target < 0) return id;
  }
  return ids[ids.length - 1];
};

/**
 * Advances event timers by `dt` and, if `allowNew`, maybe fires one (mutates).
 * Timers always run so festivals and cooldowns end even while offline.
 */
export const updateEvents = (
  state: GameState,
  dt: number,
  rng: Rng,
  allowNew = true
) => {
  const cooldowns = Object.fromEntries(
    Object.entries(state.events.cooldowns)
      .map(([id, left]) => [id, (left as number) - dt])
      .filter(([, left]) => (left as number) > 0)
  );
  const active = state.events.active
    .map((a) => ({ ...a, remaining: a.remaining - dt }))
    .filter((a) => a.remaining > 0);
  let timer = state.events.timer + dt;
  state.events = { timer, active, cooldowns };

  if (!allowNew || state.stats.timePlayed < EVENT_ROLL.graceSec) return;
  if (timer < EVENT_ROLL.intervalSec) return;

  timer = 0;
  state.events = { ...state.events, timer };
  if (rng.next() >= EVENT_ROLL.chance) return;
  const options = eligibleEvents(state);
  if (options.length === 0) return;
  applyEvent(state, pickEvent(options, rng.next()));
};
