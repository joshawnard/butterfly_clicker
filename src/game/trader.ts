// The trader's visits: when they come, what they bring and what buying it
// does. The goods themselves are in rareGoods.ts.

import { Cost, GOLDEN, PLOTS, PLOT_IDS, PlotId, ResourceId } from './config';
import { applyEvent, plantedPlots } from './events';
import { goldenStarted, isGoldenRipe, ripenGolden } from './golden';
import { journeyOpen } from './journey';
import { RARE_POSTCARD_IDS, postcardDef } from './journeyRoute';
import { pushLog } from './log';
import {
  FINDS,
  FIND_IDS,
  FindId,
  KEEPSAKES,
  KEEPSAKE_IDS,
  KeepsakeId,
  RarePrice,
  TRADER,
  isResident,
  keepsakePrice,
  keepsakeText,
} from './rareGoods';
import { Rng } from './rng';
import { canAfford, hasUpgrade, isDiscovered, resourceCap } from './selectors';
import type { GameState } from './state';
import { cloneForTick } from './tick';

const pick = <T>(list: readonly T[], rng: Rng): T =>
  list[Math.floor(rng.next() * list.length)];

const knows = (state: GameState, materials: readonly ResourceId[]): boolean =>
  materials.every((id) => isDiscovered(state, id));

const missingPostcards = (state: GameState) =>
  RARE_POSTCARD_IDS.filter((id) => !state.journey.postcards.includes(id));

/** Whether a find would be any use to this garden. Each is a function of its
 *  own, as the files they come from may still be loading. */
const suits: Record<FindId, (state: GameState) => boolean> = {
  silk: (s) => goldenStarted(s),
  compass: (s) => journeyOpen(s),
  oldMap: (s) => journeyOpen(s) && missingPostcards(s).length > 0,
  bell: (s) => plantedPlots(s).length > 0,
  seedTin: (s) => PLOT_IDS.some((id) => s.plots[id].unlocked),
  dustJar: (s) => goldenStarted(s),
};

/** Every find the trader might bring. */
export const possibleFinds = (state: GameState): FindId[] =>
  FIND_IDS.filter(
    (id) => knows(state, FINDS[id].price.materials) && suits[id](state)
  );

/** The trader goes looking once you've a stall and a find to pay for. */
export const traderStarted = (state: GameState): boolean =>
  hasUpgrade(state, 'tradingPost') &&
  (state.trader.visit !== null || possibleFinds(state).length > 0);

export const priceOf = (
  state: GameState,
  { materials, share }: RarePrice
): Cost =>
  Object.fromEntries(
    materials.map((id) => [id, Math.ceil(resourceCap(state, id) * share)])
  );

export const findCost = (state: GameState, id: FindId): Cost =>
  priceOf(state, FINDS[id].price);

export const keepsakeCost = (state: GameState, id: KeepsakeId): Cost =>
  priceOf(state, keepsakePrice(id));

/** Sets the trader's goods out (mutates a state you own). */
export const arrive = (state: GameState, rng: Rng) => {
  const { keepsakes, last } = state.trader;
  const count = keepsakes.length >= TRADER.regularAt ? 2 : 1;
  const possible = possibleFinds(state);
  // Something different from last time, if there is anything.
  const pool = possible.filter((id) => !last.includes(id));
  const again = possible.filter((id) => last.includes(id));
  const finds: FindId[] = [];
  while (finds.length < count && pool.length + again.length > 0) {
    const from = pool.length > 0 ? pool : again;
    const find = pick(from, rng);
    from.splice(from.indexOf(find), 1);
    finds.push(find);
  }
  const unowned = KEEPSAKE_IDS.filter(
    (id) => !keepsakes.includes(id) && knows(state, KEEPSAKES[id].materials)
  );
  const keepsake = unowned.length > 0 ? pick(unowned, rng) : null;
  state.trader = {
    ...state.trader,
    visit: { left: TRADER.staySec, finds, keepsake },
    last: finds,
    nextIn: isResident(keepsakes)
      ? TRADER.residentGapSec
      : TRADER.minGapSec + rng.next() * (TRADER.maxGapSec - TRADER.minGapSec),
  };
  const brought = [
    ...finds.map((id) => FINDS[id].name),
    ...(keepsake ? [KEEPSAKES[keepsake].name] : []),
  ];
  pushLog(
    state,
    'event',
    `The trader is back with something rare: ${brought.join(', ')}.`
  );
};

/**
 * Real time passing for the trader (mutates a state you own). While you're
 * `away` they may arrive, but never leave before you've had a chance to look.
 */
export const passTrader = (state: GameState, seconds: number, away = false) => {
  if (seconds <= 0 || !traderStarted(state)) return;
  const nextIn = state.trader.nextIn - seconds;
  let { visit } = state.trader;
  if (visit) {
    const least = away ? Math.min(visit.left, TRADER.graceSec) : 0;
    const left = Math.max(least, visit.left - seconds);
    visit = left > 0 ? { ...visit, left } : null;
  }
  state.trader = { ...state.trader, visit, nextIn: Math.max(0, nextIn) };
  if (visit || nextIn > 0 || possibleFinds(state).length === 0) return;
  const rng = new Rng(state.rngSeed);
  arrive(state, rng);
  state.rngSeed = rng.seed;
  // They may have been here a while already.
  if (nextIn < 0) passTrader(state, -nextIn, away);
};

/** Why a find would be wasted just now, if it would. */
export const findBlocked = (state: GameState, id: FindId): string | null => {
  switch (id) {
    case 'silk':
      return isGoldenRipe(state)
        ? 'Your golden chrysalis is ripe already. Open it first.'
        : null;
    case 'compass':
      return state.trader.compass
        ? 'You have one ready for the next flight.'
        : null;
    case 'oldMap':
      return missingPostcards(state).length === 0
        ? 'You have every rare postcard.'
        : null;
    default:
      return null;
  }
};

/** Plots a find can be used on. */
export const findPlots = (state: GameState, id: FindId): PlotId[] =>
  id === 'bell'
    ? plantedPlots(state)
    : PLOT_IDS.filter((p) => state.plots[p].unlocked);

export const canBuyFind = (state: GameState, id: FindId): boolean =>
  (state.trader.visit?.finds.includes(id) ?? false) &&
  findBlocked(state, id) === null &&
  canAfford(state, findCost(state, id));

export const canBuyKeepsake = (state: GameState): boolean => {
  const keepsake = state.trader.visit?.keepsake;
  return !!keepsake && canAfford(state, keepsakeCost(state, keepsake));
};

/** Whether the trader has something you could buy right now. */
export const hasRareDeal = (state: GameState): boolean =>
  canBuyKeepsake(state) ||
  (state.trader.visit?.finds.some((id) => canBuyFind(state, id)) ?? false);

/** Pays (mutates a state you own). */
const pay = (state: GameState, cost: Cost) => {
  for (const [id, n] of Object.entries(cost) as [ResourceId, number][])
    state.resources[id] -= n;
};

/** Does what a find does (mutates), and says so. */
const applyFind = (
  state: GameState,
  id: FindId,
  plot: PlotId | undefined,
  rng: Rng
): string => {
  switch (id) {
    case 'silk':
      ripenGolden(state, GOLDEN.ripeSec);
      return 'your golden chrysalis is ready to open.';
    case 'compass': {
      const { leg } = state.journey;
      if (leg && leg.left > 0) {
        state.journey = {
          ...state.journey,
          leg: { ...leg, left: leg.left / 2 },
        };
        return 'your Monarchs will be there in half the time.';
      }
      state.trader = { ...state.trader, compass: true };
      return 'your Monarchs will take half the time on their next flight.';
    }
    case 'oldMap': {
      const card = pick(missingPostcards(state), rng);
      state.journey = {
        ...state.journey,
        postcards: [...state.journey.postcards, card],
      };
      return `it led to the ${postcardDef(card).name} postcard.`;
    }
    case 'bell': {
      const blessings = [
        'fairyGift',
        'fairyDust',
        // Worth nothing until something from the plot is in the garden.
        ...(state.plots[plot!].kaleidoscopes > 0
          ? (['fairyBloom'] as const)
          : []),
      ] as const;
      const event = pick(blessings, rng);
      // A blessing already going moves to the plot you chose.
      state.events = {
        ...state.events,
        active: state.events.active.filter((e) => e.id !== event),
      };
      applyEvent(state, event, rng, { plot, sure: true });
      return `a fairy came to the ${PLOTS[plot!].hostPlant}.`;
    }
    case 'seedTin':
      state.plots[plot!].plants += TRADER.seedTinPlants;
      return `${TRADER.seedTinPlants} new ${PLOTS[plot!].hostPlant} plants.`;
    case 'dustJar':
      state.golden = {
        ...state.golden,
        dust: state.golden.dust + TRADER.dustJar,
      };
      return `+${TRADER.dustJar} gold dust.`;
  }
};

export const buyFind = (
  start: GameState,
  id: FindId,
  plot?: PlotId
): GameState => {
  if (!canBuyFind(start, id)) return start;
  if (FINDS[id].forPlot && !(plot && findPlots(start, id).includes(plot)))
    return start;
  const state = cloneForTick(start);
  const rng = new Rng(state.rngSeed);
  pay(state, findCost(start, id));
  const visit = start.trader.visit!;
  state.trader = {
    ...start.trader,
    visit: { ...visit, finds: visit.finds.filter((f) => f !== id) },
  };
  const result = applyFind(state, id, plot, rng);
  pushLog(state, 'event', `${FINDS[id].name}: ${result}`);
  state.rngSeed = rng.seed;
  return state;
};

export const buyKeepsake = (start: GameState): GameState => {
  if (!canBuyKeepsake(start)) return start;
  const state = cloneForTick(start);
  const visit = start.trader.visit!;
  const id = visit.keepsake!;
  pay(state, keepsakeCost(start, id));
  const keepsakes = [...start.trader.keepsakes, id];
  const settled = isResident(keepsakes);
  state.trader = {
    ...start.trader,
    keepsakes,
    visit: { ...visit, keepsake: null },
    nextIn: settled
      ? Math.min(start.trader.nextIn, TRADER.residentGapSec)
      : start.trader.nextIn,
  };
  pushLog(
    state,
    'event',
    `${KEEPSAKES[id].name}, yours forever: ${keepsakeText(id, keepsakes)}.`
  );
  if (settled) {
    pushLog(
      state,
      'event',
      'You have every keepsake, and the trader has moved in! Look for their stall in the garden.'
    );
  }
  return state;
};
