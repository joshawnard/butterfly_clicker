// CivClicker-style random events: raids and windfalls rolled on a timer.

import {
  EVENTS,
  EVENT_IDS,
  EVENT_ROLL,
  EVENT_TUNING,
  EventId,
  PLOTS,
  PLOT_IDS,
  PlotId,
} from './config';
import { formatNumber } from './format';
import { pushLog } from './log';
import { Rng } from './rng';
import {
  caterpillarCap,
  hasUpgrade,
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

/** Plots with something growing in them: what pests go after. */
export const plantedPlots = (state: GameState): PlotId[] =>
  PLOT_IDS.filter((id) => state.plots[id].plants > 0);

/** Pests only come once the village can send defenders. */
const defended = (s: GameState) => hasUpgrade(s, 'gnomeVillage');

export const EVENT_ELIGIBLE: Record<EventId, (s: GameState) => boolean> = {
  aphids: (s) => defended(s) && plantedPlots(s).length > 0,
  rainstorm: (s) => plotsUnlocked(s) >= 1,
  waspRaid: (s) =>
    defended(s) &&
    sumPlots(s, 'caterpillars') + sumPlots(s, 'butterflies') >= 1,
  festival: (s) => totalKaleidoscopes(s) >= 1,
  crystalVein: () => true,
};

/**
 * Share of a raid that gets through. Defenders cover the garden in
 * proportion to how much is planted, so a bigger garden needs more of them,
 * and they never stop more than EVENT_TUNING.maxProtection.
 */
const raidShare = (defenders: number, perPlot: number, planted: number) => {
  if (planted === 0) return 1;
  const cover = Math.min(1, defenders / (perPlot * planted));
  return 1 - cover * EVENT_TUNING.maxProtection;
};

export const aphidShare = (state: GameState) =>
  raidShare(
    state.jobs.gardener,
    EVENT_TUNING.gardenersPerPlot,
    plantedPlots(state).length
  );

export const waspShare = (state: GameState) =>
  raidShare(
    state.jobs.guardian,
    EVENT_TUNING.guardiansPerPlot,
    plantedPlots(state).length
  );

/** The plots aphids land on: random ones, or the lushest without an rng. */
const aphidTargets = (state: GameState, rng?: Rng): PlotId[] => {
  const pool = plantedPlots(state);
  const picked: PlotId[] = [];
  while (picked.length < EVENT_TUNING.aphidPlots && pool.length > 0) {
    const i = rng
      ? Math.floor(rng.next() * pool.length)
      : pool.reduce(
          (best, id, k) =>
            state.plots[id].plants > state.plots[pool[best]].plants ? k : best,
          0
        );
    picked.push(pool.splice(i, 1)[0]);
  }
  return picked;
};

const listNames = (names: string[]) =>
  names.length <= 1
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

/** Applies an event's immediate effect and logs it (mutates). */
export const applyEvent = (state: GameState, id: EventId, rng?: Rng) => {
  switch (id) {
    case 'aphids': {
      const loss = EVENT_TUNING.aphidPlantLoss * aphidShare(state);
      const targets = aphidTargets(state, rng);
      let killed = 0;
      for (const plot of targets) {
        const before = state.plots[plot];
        const lost = Math.round(before.plants * loss);
        if (lost <= 0) continue;
        killed += lost;
        state.plots[plot] = { ...before, plants: before.plants - lost };
        // Fewer plants hold fewer caterpillars.
        state.plots[plot].caterpillars = Math.min(
          before.caterpillars,
          caterpillarCap(state, plot)
        );
      }
      const where = listNames(targets.map((p) => PLOTS[p].hostPlant));
      const guarded = state.jobs.gardener > 0;
      pushLog(
        state,
        'event',
        killed > 0
          ? `🐛 Aphids swarmed the ${where} and killed ${formatNumber(killed)} ${killed === 1 ? 'plant' : 'plants'}.` +
              (guarded
                ? ' Your gardeners saved some.'
                : ' Gardeners would help.')
          : `🐛 Aphids swarmed the ${where}, but your gardeners kept them off.`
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
      const share = waspShare(state);
      const caterpillars = sumPlots(state, 'caterpillars');
      const butterflies = sumPlots(state, 'butterflies');
      scalePlots(
        state,
        'caterpillars',
        1 - EVENT_TUNING.waspCaterpillarLoss * share
      );
      scalePlots(
        state,
        'butterflies',
        1 - EVENT_TUNING.waspButterflyLoss * share
      );
      const grubs = caterpillars - sumPlots(state, 'caterpillars');
      const eaten = butterflies - sumPlots(state, 'butterflies');
      const guarded = state.jobs.guardian > 0;
      pushLog(
        state,
        'event',
        grubs + eaten >= 1
          ? `🐝 Wasps raided the garden: ${formatNumber(grubs)} caterpillars and ${formatNumber(eaten)} butterflies lost.` +
              (guarded
                ? ' Your guardians fought some off.'
                : ' Guardians would help.')
          : '🐝 Wasps raided the garden, but your guardians drove them off.'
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
  applyEvent(state, pickEvent(options, rng.next()), rng);
};
