// How the Monarch's journey works: sending a party, the time it takes, and
// what comes home. The route and everything to collect are in journeyRoute.ts.

import { BUFFS, PLOTS, PLOT_IDS, RESOURCES, PlotId } from './config';
import { formatNumber } from './format';
import {
  GIFTS,
  GIFT_IDS,
  GIFT_PLANTS,
  GOLDENROD_SEC,
  GiftId,
  HOME,
  PostcardId,
  RARE_POSTCARDS,
  RARE_POSTCARD_IDS,
  SILVER_SCALE,
  STOPS,
  WAYS,
  Way,
  placeName,
  postcardDef,
} from './journeyRoute';
import { pushLog } from './log';
import { Rng } from './rng';
import {
  isDiscovered,
  nectarIncome,
  releaseCost,
  resourceCap,
} from './selectors';
import { GameState, JourneyGift } from './state';
import { addCapped, cloneForTick } from './tick';

/** The plot the travellers come from, and the only one that migrates. */
export const MIGRANT: PlotId = 'milkweed';

/** The map opens with the Milkweed plot and stays open in later seasons. */
export const journeyOpen = (state: GameState): boolean =>
  state.plots[MIGRANT].unlocked || state.journey.sent > 0;

/** Each leg takes as many Monarchs as releasing a group would. */
export const partySize = (state: GameState): number =>
  releaseCost(state, MIGRANT);

/** Where the next leg goes: from home, a new trip starts again. */
export const nextStop = (at: number): number => (at >= HOME ? 1 : at + 1);

export const legSeconds = (to: number, way: Way): number =>
  STOPS[to].hours * WAYS[way].time * 3600;

export const hasArrived = (state: GameState): boolean =>
  state.journey.leg !== null && state.journey.leg.left <= 0;

export const canDepart = (state: GameState): boolean =>
  state.journey.leg === null &&
  state.plots[MIGRANT].unlocked &&
  Math.floor(state.plots[MIGRANT].butterflies) >= partySize(state);

/** Sends a party on the next leg. */
export const depart = (start: GameState, way: Way): GameState => {
  if (!canDepart(start)) return start;
  const state = cloneForTick(start);
  const size = partySize(start);
  const { journey } = start;
  const to = nextStop(journey.at);
  const total = legSeconds(to, way) / (start.trader.compass ? 2 : 1);
  state.trader = { ...start.trader, compass: false };
  state.plots[MIGRANT].butterflies -= size;
  const first = !journey.postcards.includes('canada');
  state.journey = {
    ...journey,
    // A new trip: home is Canada again.
    at: to - 1,
    leg: { to, way, left: total, total, size },
    sent: journey.sent + size,
    postcards: first ? [...journey.postcards, 'canada'] : journey.postcards,
    news: null,
  };
  pushLog(
    state,
    'event',
    `${formatNumber(size)} Monarchs set off for ${placeName(to)}, ${WAYS[way].doing}.`
  );
  return state;
};

/** Flies the party on by this many seconds (mutates a state you own).
 *  Returns whether that's when they arrived. */
export const fly = (state: GameState, seconds: number): boolean => {
  const { leg } = state.journey;
  if (!leg || leg.left <= 0 || seconds <= 0) return false;
  const left = Math.max(0, leg.left - seconds);
  state.journey = { ...state.journey, leg: { ...leg, left } };
  if (left > 0) return false;
  pushLog(
    state,
    'event',
    `Your Monarchs reached ${placeName(leg.to)}. See what they sent!`
  );
  return true;
};

/** Stores a gift can top up: only those you've discovered. */
const storesFor = (state: GameState, id: GiftId) =>
  (GIFTS[id].fills?.stores ?? []).filter((r) => isDiscovered(state, r));

/** A store this empty, or emptier, is worth topping up. */
const WORTH_FILLING = 0.1;
const hasRoom = (state: GameState, id: GiftId) =>
  storesFor(state, id).some(
    (r) => state.resources[r] <= resourceCap(state, r) * (1 - WORTH_FILLING)
  );

/** Everyday gifts that would be some use to you now. */
const usefulGifts = (state: GameState): GiftId[] =>
  GIFT_IDS.filter(
    (id) => id !== 'scale' && (!GIFTS[id].fills || hasRoom(state, id))
  );

const pick = <T>(list: readonly T[], rng: Rng): T =>
  list[Math.floor(rng.next() * list.length)];

/** Opens one gift (mutates), and says what it came to. */
const openGift = (state: GameState, id: GiftId, rng: Rng): JourneyGift => {
  const { fills } = GIFTS[id];
  if (fills) {
    const notes = storesFor(state, id).map((r) => {
      const added = addCapped(state, r, resourceCap(state, r) * fills.share);
      return added >= 1
        ? `+${formatNumber(Math.floor(added))} ${RESOURCES[r].label}`
        : `${RESOURCES[r].label} was already full`;
    });
    return { id, note: notes.join(', ') };
  }
  switch (id) {
    case 'goldenrod': {
      const added = addCapped(
        state,
        'crystalis',
        nectarIncome(state) * GOLDENROD_SEC
      );
      state.stats.crystalisEarned += added;
      return { id, note: `+${formatNumber(Math.floor(added))} Nectar` };
    }
    case 'seeds': {
      const plot = pick(
        PLOT_IDS.filter((p) => state.plots[p].unlocked),
        rng
      );
      if (!plot) return { id, note: 'No plot to plant them in yet' };
      state.plots[plot].plants += GIFT_PLANTS;
      return { id, note: `+${GIFT_PLANTS} ${PLOTS[plot].hostPlant}` };
    }
    case 'scale':
      state.journey = { ...state.journey, scales: state.journey.scales + 1 };
      return {
        id,
        note: `Monarch income +${Math.round(state.journey.scales * SILVER_SCALE.income * 100)}% in all`,
      };
    default: {
      // Another bundle of floss adds to what's left of the last.
      const running = state.buffs.find((b) => b.id === 'milkweedFloss');
      state.buffs = [
        ...state.buffs.filter((b) => b !== running),
        {
          id: 'milkweedFloss',
          remaining:
            (running?.remaining ?? 0) + BUFFS.milkweedFloss.durationSec,
        },
      ];
      return { id, note: GIFTS[id].description };
    }
  }
};

/** Opens what an arrived party sent: new postcards, then gifts. */
export const openMail = (start: GameState): GameState => {
  const { leg } = start.journey;
  if (!leg || !hasArrived(start)) return start;
  const state = cloneForTick(start);
  const rng = new Rng(state.rngSeed);
  const { postcards: had, sent } = start.journey;

  const fresh: PostcardId[] = [];
  const stop = STOPS[leg.to].id;
  if (!had.includes(stop)) fresh.push(stop);
  for (const id of RARE_POSTCARD_IDS) {
    const { on, chance } = RARE_POSTCARDS[id];
    if (!had.includes(id) && on(leg, sent) && rng.next() < chance)
      fresh.push(id);
  }
  state.journey = {
    ...start.journey,
    at: leg.to,
    leg: null,
    trips: start.journey.trips + (leg.to === HOME ? 1 : 0),
    postcards: [...had, ...fresh],
  };

  const gifts: JourneyGift[] = [];
  for (let i = 0; i < WAYS[leg.way].gifts; i++) {
    const silver =
      rng.next() < SILVER_SCALE.chance &&
      state.journey.scales < SILVER_SCALE.max;
    const given = gifts.map((g) => g.id);
    const others = usefulGifts(state).filter((id) => !given.includes(id));
    gifts.push(openGift(state, silver ? 'scale' : pick(others, rng), rng));
  }
  state.journey = {
    ...state.journey,
    news: { stop: leg.to, postcards: fresh, gifts },
  };
  const items = [
    ...fresh.map((id) => `the ${postcardDef(id).name} postcard`),
    ...gifts.map(({ id, note }) => `${GIFTS[id].name} (${note})`),
  ];
  pushLog(
    state,
    'event',
    `From ${placeName(leg.to)}, your Monarchs sent ${items.join(' and ')}.`
  );
  state.rngSeed = rng.seed;
  return state;
};
