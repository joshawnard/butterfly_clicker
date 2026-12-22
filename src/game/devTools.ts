// What the dev tools can do to a game: fire events, bring out sightings and
// jump ahead. Only the dev build shows them (see components/DevTools.tsx).

import {
  CHRYSALIS,
  EventId,
  PLOT_IDS,
  PlotId,
  RESOURCE_IDS,
  SightingOutcome,
} from './config';
import { applyEvent, canTrigger } from './events';
import { pushLog } from './log';
import { Rng } from './rng';
import {
  availableUpgrades,
  hasUpgrade,
  isPlotPurchasable,
  releaseCost,
  resourceCap,
} from './selectors';
import { showSighting } from './sightings';
import { GameState } from './state';
import { cloneForTick, newOrder } from './tick';

export type DevOp =
  /** Fire an event now; `plot` is where a fairy or songbird goes. */
  | { op: 'event'; event: EventId; plot?: PlotId }
  /** Bring out a rare sighting; `outcome` is what clicking it gives. */
  | { op: 'sighting'; outcome?: SightingOutcome }
  /** End every timed event, buff and sighting, and clear event cooldowns. */
  | { op: 'calm' }
  /** Have the trader post a new order. */
  | { op: 'order' }
  /** Fill every store that has a limit. */
  | { op: 'fill' }
  /** Give every planted plot a chrysalis to click. */
  | { op: 'chrysalises' }
  /** Give every open plot enough butterflies for one more group. */
  | { op: 'butterflies' }
  /** Put this many more plants in every open plot. */
  | { op: 'plants'; count: number }
  /** Open the next plot for free. */
  | { op: 'plot' }
  /** Own every upgrade on offer, for free. */
  | { op: 'upgrades' };

/** Does one dev tools job (returns a new state). */
export const applyDev = (state: GameState, action: DevOp): GameState => {
  const next = cloneForTick(state);
  const rng = new Rng(next.rngSeed);
  const open = PLOT_IDS.filter((id) => next.plots[id].unlocked);
  switch (action.op) {
    case 'event': {
      const { event, plot } = action;
      if (!canTrigger(state, event)) return state;
      // Start afresh, so a repeat replaces the last one and is seen again.
      const cooldowns = { ...next.events.cooldowns };
      delete cooldowns[event];
      next.events = {
        ...next.events,
        active: next.events.active.filter((e) => e.id !== event),
        cooldowns,
      };
      applyEvent(next, event, rng, { plot, sure: true });
      break;
    }
    case 'sighting':
      showSighting(next, rng, action.outcome);
      break;
    case 'calm':
      next.events = { ...next.events, active: [], cooldowns: {} };
      next.buffs = [];
      next.sighting = { ...next.sighting, active: null };
      break;
    case 'order':
      if (!hasUpgrade(next, 'tradingPost')) return state;
      next.market = {
        ...next.market,
        order: newOrder(next, rng) ?? next.market.order,
      };
      break;
    case 'fill':
      for (const id of RESOURCE_IDS) {
        const cap = resourceCap(next, id);
        if (Number.isFinite(cap))
          next.resources[id] = Math.max(next.resources[id], cap);
      }
      break;
    case 'chrysalises':
      for (const id of open) {
        const plot = next.plots[id];
        if (plot.plants === 0) continue;
        plot.chrysalises = Math.max(1, plot.chrysalises);
        plot.readyIn = 0;
      }
      break;
    case 'butterflies':
      for (const id of open) {
        const plot = next.plots[id];
        plot.butterflies = Math.max(plot.butterflies, releaseCost(next, id));
      }
      break;
    case 'plants':
      for (const id of open) next.plots[id].plants += action.count;
      break;
    case 'plot': {
      const id = PLOT_IDS.find(
        (p) => !next.plots[p].unlocked && isPlotPurchasable(next, p)
      );
      if (!id) return state;
      next.plots[id].unlocked = true;
      next.plots[id].readyIn = CHRYSALIS.readySec;
      break;
    }
    case 'upgrades': {
      const bought = availableUpgrades(next);
      next.upgrades = [...next.upgrades, ...bought];
      pushLog(next, 'info', `Dev tools: ${bought.length} upgrades bought.`);
      break;
    }
  }
  next.rngSeed = rng.seed;
  return next;
};
