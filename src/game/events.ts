// Random events rolled on a timer: raids, windfalls and fairy blessings.

import {
  EVENTS,
  EVENT_IDS,
  EVENT_ROLL,
  EVENT_TUNING,
  EventId,
  PLOTS,
  PLOT_IDS,
  PlotId,
  JOBS,
  JOB_IDS,
  RESOURCES,
  ResourceId,
} from './config';
import { eventLikelihood, phaseAt } from './daynight';
import { formatNumber } from './format';
import { pushLog } from './log';
import { Rng } from './rng';
import {
  butterflyRate,
  caterpillarCap,
  grossProduction,
  releaseCost,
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

const addUpToCap = (state: GameState, id: ResourceId, amount: number) => {
  const room = Math.max(0, resourceCap(state, id) - state.resources[id]);
  const added = Math.min(amount, room);
  state.resources = { ...state.resources, [id]: state.resources[id] + added };
  return added;
};

/**
 * What a windfall of one good brings: a flat minimum early on, then in step
 * with what you make and how much you can store.
 */
export const windfall = (state: GameState, id: ResourceId): number => {
  const { windfallMin, windfallSec, windfallCapShare } = EVENT_TUNING;
  const min = id in windfallMin ? windfallMin[id as 'water'] : windfallMin.raw;
  return Math.floor(
    Math.max(
      min,
      grossProduction(state, id) * windfallSec,
      resourceCap(state, id) * windfallCapShare
    )
  );
};

/** Starts a timed event's effects (mutates). */
const begin = (state: GameState, id: EventId) => {
  state.events = {
    ...state.events,
    active: [
      ...state.events.active,
      { id, remaining: EVENTS[id].durationSec ?? 0 },
    ],
  };
};

/** Raw goods your gnomes know how to find: what a magpie might bring. */
const knownRawGoods = (state: GameState): ResourceId[] =>
  JOB_IDS.map((job) => JOBS[job].rawDrop)
    .filter((drop) => drop && hasUpgrade(state, drop.discoveredBy))
    .map((drop) => drop!.resource);

/** Plots with something growing in them: what pests go after. */
export const plantedPlots = (state: GameState): PlotId[] =>
  PLOT_IDS.filter((id) => state.plots[id].plants > 0);

const releasedFrom = (state: GameState, id: PlotId) =>
  state.plots[id].kaleidoscopes > 0;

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
  leafFall: (s) => plotsUnlocked(s) >= 1,
  mushroomFlush: defended,
  magpie: (s) => knownRawGoods(s).length > 0,
  songbird: (s) => plantedPlots(s).length >= 2,
  fairyGift: (s) => plantedPlots(s).length >= 2,
  fairyDust: (s) => plantedPlots(s).length >= 2,
  fairyBloom: (s) => PLOT_IDS.filter((id) => releasedFrom(s, id)).length >= 2,
  goldenNoon: (s) => s.devotion.deity === 'sun',
  risingSpring: (s) => s.devotion.deity === 'water',
  turningSoil: (s) => s.devotion.deity === 'earth',
  midnightFeast: (s) => s.devotion.deity === 'fungi',
};

/**
 * Share of a raid that gets through. Defenders cover the garden in
 * proportion to how much is planted, so a bigger garden needs more of them,
 * and they never stop more than EVENT_TUNING.maxProtection.
 */
/** How much of the planted garden its defenders cover, from 0 to 1. */
const raidCover = (defenders: number, perPlot: number, planted: number) =>
  planted === 0 ? 1 : Math.min(1, defenders / (perPlot * planted));

export const aphidCover = (state: GameState) =>
  raidCover(
    state.jobs.gardener,
    EVENT_TUNING.gardenersPerPlot,
    plantedPlots(state).length
  );

export const waspCover = (state: GameState) =>
  raidCover(
    state.jobs.guardian,
    EVENT_TUNING.guardiansPerPlot,
    plantedPlots(state).length
  );

/** Share of a raid that gets through once it lands. */
export const aphidShare = (state: GameState) =>
  plantedPlots(state).length === 0
    ? 1
    : 1 - aphidCover(state) * EVENT_TUNING.maxProtection;

export const waspShare = (state: GameState) =>
  plantedPlots(state).length === 0
    ? 1
    : 1 - waspCover(state) * EVENT_TUNING.maxProtection;

/** Chance defenders turn a raid away before it lands at all. */
export const repelChance = (cover: number) => cover * EVENT_TUNING.maxRepel;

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

/** One of `items`: a random one, or the first without an rng. */
const pickOne = <T>(items: T[], rng?: Rng): T =>
  items[rng ? Math.floor(rng.next() * items.length) : 0];

const listNames = (names: string[]) =>
  names.length <= 1
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

const REPEL_LOG: Partial<Record<EventId, string>> = {
  aphids: '🧤 Aphids drifted in, but your gardeners shooed them off.',
  waspRaid: '🛡️ Wasps circled the garden, but your guardians chased them away.',
};

/**
 * Defenders sometimes turn a raid away entirely (needs an rng, so
 * deterministic calls always land). Starts the cooldown and logs it.
 */
const repelled = (state: GameState, id: EventId, rng?: Rng) => {
  const cover =
    id === 'aphids'
      ? aphidCover(state)
      : id === 'waspRaid'
        ? waspCover(state)
        : 0;
  if (!rng || cover <= 0 || rng.next() >= repelChance(cover)) return false;
  pushLog(state, 'event', REPEL_LOG[id] ?? '');
  state.events = {
    ...state.events,
    cooldowns: { ...state.events.cooldowns, [id]: EVENTS[id].cooldownSec },
  };
  return true;
};

/** Events that land on one plot can be sent to a chosen one. */
export const TARGETED_EVENTS: readonly EventId[] = [
  'songbird',
  'fairyGift',
  'fairyDust',
  'fairyBloom',
];

/** Whether an event has anything to act on, however unlikely it'd be. A
 *  deity's needs nothing, so the dev tools can try them all. */
export const canTrigger = (state: GameState, id: EventId): boolean =>
  EVENTS[id].deity !== undefined ||
  (TARGETED_EVENTS.includes(id)
    ? plantedPlots(state).length > 0
    : EVENT_ELIGIBLE[id](state));

/**
 * Applies an event's immediate effect and logs it (mutates). `plot` sends it
 * to that plot; `sure` means defenders can't turn it away. For the dev tools.
 */
export const applyEvent = (
  state: GameState,
  id: EventId,
  rng?: Rng,
  { plot: chosen, sure = false }: { plot?: PlotId; sure?: boolean } = {}
) => {
  if (!sure && repelled(state, id, rng)) return;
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
      const added = addUpToCap(state, 'water', windfall(state, 'water'));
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
      begin(state, id);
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
        `🍯 A nectar flow! Your gnomes gathered +${formatNumber(added)} Nectar.`
      );
      break;
    }
    case 'leafFall': {
      const added = addUpToCap(
        state,
        'fertilizer',
        windfall(state, 'fertilizer')
      );
      pushLog(
        state,
        'event',
        `🍂 A gust brought the leaves down: +${formatNumber(added)} fertilizer.`
      );
      break;
    }
    case 'mushroomFlush': {
      const added = addUpToCap(
        state,
        'mushrooms',
        windfall(state, 'mushrooms')
      );
      state.stats = {
        ...state.stats,
        mushroomsForaged: state.stats.mushroomsForaged + added,
      };
      pushLog(
        state,
        'event',
        `🍄 Mushrooms popped up everywhere overnight: +${formatNumber(added)}.`
      );
      break;
    }
    case 'magpie': {
      const good = pickOne(knownRawGoods(state), rng);
      const added = addUpToCap(state, good, windfall(state, good));
      pushLog(
        state,
        'event',
        `🐦 A magpie dropped off a hoard: +${formatNumber(added)} ${RESOURCES[good].label}.`
      );
      break;
    }
    case 'songbird': {
      const plot = chosen ?? pickOne(plantedPlots(state), rng);
      const before = state.plots[plot];
      const sown = Math.max(
        1,
        Math.round(before.plants * EVENT_TUNING.songbirdPlants)
      );
      state.plots[plot] = { ...before, plants: before.plants + sown };
      pushLog(
        state,
        'event',
        `🐦 A songbird scattered seeds: ${formatNumber(sown)} new ${PLOTS[plot].hostPlant} ${sown === 1 ? 'plant' : 'plants'}.`
      );
      break;
    }
    case 'fairyGift': {
      const plot = chosen ?? pickOne(plantedPlots(state), rng);
      const before = state.plots[plot];
      const gift = Math.ceil(
        Math.max(
          releaseCost(state, plot),
          butterflyRate(state, plot) * EVENT_TUNING.fairyGiftSec
        )
      );
      state.plots[plot] = { ...before, butterflies: before.butterflies + gift };
      pushLog(
        state,
        'event',
        `🧚 A fairy blessed the ${PLOTS[plot].hostPlant}: ${formatNumber(gift)} ${PLOTS[plot].butterfly} butterflies appeared.`
      );
      break;
    }
    case 'fairyDust':
    case 'fairyBloom': {
      const pool =
        id === 'fairyDust'
          ? plantedPlots(state)
          : PLOT_IDS.filter((p) => releasedFrom(state, p));
      const plot =
        chosen ?? pickOne(pool.length > 0 ? pool : plantedPlots(state), rng);
      const { durationSec = 0, blessing = '' } = EVENTS[id];
      state.events = {
        ...state.events,
        active: [...state.events.active, { id, remaining: durationSec, plot }],
      };
      pushLog(
        state,
        'event',
        `🧚 A fairy blessed the ${PLOTS[plot].hostPlant}: ${blessing.toLowerCase()} for ${durationSec / 60} minutes.`
      );
      break;
    }
    case 'goldenNoon':
      begin(state, id);
      pushLog(
        state,
        'event',
        '✨ Aurelia spread her wings: Golden Noon! Garden income ×2 for a minute.'
      );
      break;
    case 'risingSpring': {
      const added = addUpToCap(state, 'water', resourceCap(state, 'water'));
      begin(state, id);
      pushLog(
        state,
        'event',
        `✨ A spring rose where Rillwen stood: +${formatNumber(added)} water, and plants drink half as much for 3 minutes.`
      );
      break;
    }
    case 'turningSoil': {
      const added = addUpToCap(
        state,
        'fertilizer',
        windfall(state, 'fertilizer') * EVENT_TUNING.deityWindfalls
      );
      begin(state, id);
      pushLog(
        state,
        'event',
        `✨ Old Mother Loam turned the soil: +${formatNumber(added)} fertilizer, and caterpillars appear twice as fast for 3 minutes.`
      );
      break;
    }
    case 'midnightFeast': {
      const added = addUpToCap(
        state,
        'mushrooms',
        windfall(state, 'mushrooms') * EVENT_TUNING.deityWindfalls
      );
      state.stats = {
        ...state.stats,
        mushroomsForaged: state.stats.mushroomsForaged + added,
      };
      begin(state, id);
      pushLog(
        state,
        'event',
        `✨ Sporrick threw a feast: +${formatNumber(added)} mushrooms, and every gnome but the Foragers works 50% faster for 2 minutes.`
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

/** An event's weight at this time of day. */
const weightNow = (state: GameState, id: EventId): number =>
  EVENTS[id].weight * eventLikelihood(id, phaseAt(state.clock).phase);

export const eligibleEvents = (state: GameState): EventId[] =>
  EVENT_IDS.filter(
    (id) =>
      (state.events.cooldowns[id] ?? 0) <= 0 &&
      !state.events.active.some((a) => a.id === id) &&
      weightNow(state, id) > 0 &&
      EVENT_ELIGIBLE[id](state)
  );

/** Weighted pick; `roll` is in [0, 1). */
export const pickEvent = (
  ids: EventId[],
  roll: number,
  weight = (id: EventId) => EVENTS[id].weight
): EventId => {
  const total = ids.reduce((sum, id) => sum + weight(id), 0);
  let target = roll * total;
  for (const id of ids) {
    target -= weight(id);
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
  // An empty list stays the same one, so cached effects stay good.
  const active =
    state.events.active.length === 0
      ? state.events.active
      : state.events.active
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
  const id = pickEvent(options, rng.next(), (e) => weightNow(state, e));
  applyEvent(state, id, rng);
};
