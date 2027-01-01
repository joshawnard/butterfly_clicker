import {
  EVENTS,
  BUILDINGS,
  BaseResourceId,
  CLICK_RAW,
  BuildingId,
  CHRYSALIS,
  DEVOTION,
  DEVOTION_LEVELS,
  DevotionLevel,
  devotionUpgradeId,
  MARKET,
  TradeGood,
  Cost,
  JOBS,
  JOB_IDS,
  JobId,
  PLOTS,
  PLOT_IDS,
  PlotId,
  RESOURCES,
  ResourceId,
  UPGRADES,
  UpgradeId,
  seasonReward,
  wonderUpgradeId,
} from './config';
import { DEITIES, DeityId, OFFERING_LINES } from './deities';
import { openGolden, spendDust } from './golden';
import { depart, openMail } from './journey';
import type { Way } from './journeyRoute';
import { FindId, isResident } from './rareGoods';
import { buyFind, buyKeepsake } from './trader';
import { catchUp } from './offline';
import { BandId } from './species';
import { checkAchievements } from './achievements';
import { formatNumber } from './format';
import { withLog } from './log';
import {
  availableBlends,
  buildingCost,
  canAfford,
  canFillOrder,
  gardenIncome,
  gatherPower,
  rawFindAmount,
  rawFindChance,
  buyPrice,
  hasUpgrade,
  marketGoods,
  marketStock,
  maxBuy,
  maxSell,
  nextExpansion,
  gardenRoom,
  offeringCost,
  nectarIncome,
  sellPrice,
  hireCost,
  housing,
  isJobAvailable,
  isPlotPurchasable,
  jobSlots,
  meetsRequirement,
  plantCost,
  plotUnlockCost,
  releaseCost,
  renounceCost,
  seedCost,
  unemployed,
  canStartSeason,
  seasonsWith,
  readyChrysalises,
} from './selectors';
import { nextRandom } from './rng';
import { DevOp, applyDev } from './devTools';
import { clickSighting } from './sightings';
import { addCapped, advanceBy } from './tick';
import { GameState, createInitialState, emptyDevotion } from './state';

export type GameAction =
  | { type: 'TICK'; dt: number }
  | { type: 'MINE'; resource: BaseResourceId }
  | { type: 'UNLOCK_PLOT'; plot: PlotId }
  | { type: 'BUY_SEED'; plot: PlotId }
  | { type: 'PLANT'; plot: PlotId }
  | { type: 'RELEASE'; plot: PlotId }
  /** Release every group every plot can afford. */
  /** Every full group, or just those in one tier. */
  | { type: 'RELEASE_ALL'; band?: BandId }
  /** Expand the Flower Garden, doubling its room. */
  | { type: 'EXPAND_GARDEN' }
  | { type: 'TOGGLE_BAND'; band: BandId }
  /** Click a plot's ready chrysalis for bonus butterflies and Nectar. */
  | { type: 'OPEN_CHRYSALIS'; plot: PlotId }
  | { type: 'HIRE_GNOME' }
  | { type: 'ASSIGN_JOB'; job: JobId; delta: 1 | -1 }
  /** count: how many to build, as many as you can afford (default 1). */
  | { type: 'BUILD'; building: BuildingId; count?: number }
  | { type: 'BUY_UPGRADE'; upgrade: UpgradeId }
  /** amount > 0 buys, < 0 sells; Infinity buys Max, -Infinity sells All. */
  | { type: 'TRADE'; good: TradeGood; amount: number }
  /** Hand the trader what their order asks for. */
  | { type: 'FILL_ORDER' }
  /** Buy every Nectar blend you can afford, cheapest first. */
  | { type: 'BUY_BLENDS' }
  | { type: 'CHOOSE_DEITY'; deity: DeityId }
  /** Start the garden again, keeping achievements and their deity's season reward. */
  | { type: 'NEW_SEASON' }
  | { type: 'RENOUNCE_DEITY' }
  /** Offer your deity their resource, for a devotion level. */
  | { type: 'MAKE_OFFERING' }
  /** Open the golden chrysalis, once it's ripe. */
  | { type: 'OPEN_GOLDEN' }
  | { type: 'DISMISS_GOLDEN' }
  /** Gold dust for a golden level. */
  | { type: 'SPEND_DUST'; plot: PlotId }
  /** Send Monarchs on the next leg of their journey. */
  | { type: 'SEND_MONARCHS'; way: Way }
  /** See what they sent when they arrive. */
  | { type: 'OPEN_MAIL' }
  /** Buy one of the trader's rare finds; some are for a plot. */
  | { type: 'BUY_FIND'; find: FindId; plot?: PlotId }
  | { type: 'BUY_KEEPSAKE' }
  | { type: 'CLICK_SIGHTING' }
  | { type: 'LOAD'; state: GameState }
  | { type: 'RESET'; seed?: number }
  | { type: 'DISMISS_OFFLINE' }
  | { type: 'SET_NUMBER_FORMAT'; value: GameState['settings']['numberFormat'] }
  | { type: 'SET_TEXT_SIZE'; value: GameState['settings']['textSize'] }
  | { type: 'SET_THEME'; value: GameState['settings']['theme'] }
  | { type: 'SET_FONT'; value: GameState['settings']['font'] }
  | { type: 'SET_GARDEN_LOOK'; value: GameState['settings']['gardenLook'] }
  | { type: 'MARK_SAVED'; at: number }
  /** Dev tools: pass time as if you'd been away. */
  | { type: 'SKIP'; seconds: number }
  | { type: 'CHEAT'; resource: ResourceId; amount: number }
  | ({ type: 'DEV' } & DevOp);

/** The most one Build Max click builds, so a huge bank can't stall a tick. */
export const MAX_BULK_BUILD = 1_000;

const describeCost = (cost: Cost) =>
  Object.entries(cost)
    .map(
      ([id, n]) =>
        `${formatNumber(n as number)} ${RESOURCES[id as ResourceId].label}`
    )
    .join(' + ');

const notAffordable = (state: GameState, what: string, cost: Cost) =>
  withLog(
    state,
    'warning',
    `Not enough for ${what}: needs ${describeCost(cost)}.`
  );

const spend = (state: GameState, cost: Cost): GameState => {
  const resources = { ...state.resources };
  for (const [id, amount] of Object.entries(cost)) {
    resources[id as ResourceId] -= amount as number;
  }
  return { ...state, resources };
};

/** Buys or sells at the Trading Post, as much as the request allows. */
const trade = (
  state: GameState,
  good: TradeGood,
  amount: number
): GameState => {
  if (!marketGoods(state).includes(good) || amount === 0) return state;
  const label = RESOURCES[good].label;
  if (amount > 0) {
    const n = Math.min(Math.floor(amount), maxBuy(state, good));
    if (n <= 0) {
      return state.resources.crystalis < buyPrice(state, good)
        ? notAffordable(state, `${label} at the Trading Post`, {
            crystalis: buyPrice(state, good),
          })
        : state;
    }
    const stock = marketStock(state, good);
    const spent = spend(state, { crystalis: buyPrice(state, good) * n });
    return {
      ...spent,
      resources: { ...spent.resources, [good]: spent.resources[good] + n },
      market: {
        ...spent.market,
        stock: {
          ...spent.market.stock,
          [good]: spent.market.stock[good] * (1 - n / Math.max(1, stock)),
        },
        trades: spent.market.trades + 1,
      },
    };
  }
  // Selling is paid from the trader's purse, which refills over time.
  const n = Math.min(Math.floor(-amount), maxSell(state, good));
  if (n <= 0) return state;
  const paid = sellPrice(state, good) * n;
  return {
    ...state,
    resources: {
      ...state.resources,
      [good]: state.resources[good] - n,
      crystalis: state.resources.crystalis + paid,
    },
    market: {
      ...state.market,
      purse: Math.max(
        0,
        state.market.purse - paid / (MARKET.purseSec * nectarIncome(state))
      ),
      trades: state.market.trades + 1,
    },
  };
};

const updatePlot = (
  state: GameState,
  plot: PlotId,
  patch: Partial<GameState['plots'][PlotId]>
): GameState => ({
  ...state,
  plots: { ...state.plots, [plot]: { ...state.plots[plot], ...patch } },
});

const finish = (state: GameState): GameState => {
  const next = { ...state };
  checkAchievements(next);
  return next;
};

/**
 * Keeps job counts valid: specialists within building slots, and nobody
 * employed beyond the population. Extra workers become unemployed.
 */
export const normalizeJobs = (state: GameState): GameState => {
  const jobs = { ...state.jobs };
  for (const job of JOB_IDS) {
    jobs[job] = Math.max(0, Math.min(jobs[job], jobSlots(state, job)));
  }
  let excess = JOB_IDS.reduce((sum, j) => sum + jobs[j], 0) - state.population;
  for (const job of [...JOB_IDS].reverse()) {
    if (excess <= 0) break;
    const cut = Math.min(jobs[job], excess);
    jobs[job] -= cut;
    excess -= cut;
  }
  return { ...state, jobs };
};

const mine = (state: GameState, resource: BaseResourceId): GameState => {
  const next = {
    ...state,
    resources: { ...state.resources },
    stats: { ...state.stats, clicks: state.stats.clicks + 1 },
  };
  const amount = gatherPower(state, resource);
  const added = addCapped(next, resource, amount);
  if (resource === 'crystalis') next.stats.crystalisEarned += added;
  if (resource === 'mushrooms') next.stats.mushroomsForaged += added;

  // A small chance to turn up a raw good, from the very first click.
  const [roll, rngSeed] = nextRandom(state.rngSeed);
  next.rngSeed = rngSeed;
  const raw = CLICK_RAW[resource];
  if (raw && roll < rawFindChance(state, resource)) {
    const amount = addCapped(next, raw, rawFindAmount(state, raw));
    if (amount > 0) {
      next.lastFind = {
        from: resource,
        resource: raw,
        amount,
        seq: next.stats.clicks,
      };
    }
  }
  return next;
};

export const gameReducer = (
  state: GameState,
  action: GameAction
): GameState => {
  switch (action.type) {
    case 'TICK':
      return advanceBy(state, action.dt);

    case 'MINE':
      return finish(mine(state, action.resource));

    case 'UNLOCK_PLOT': {
      const { plot } = action;
      if (state.plots[plot].unlocked) return state;
      if (!isPlotPurchasable(state, plot)) {
        return withLog(state, 'warning', 'Unlock the previous plot first.');
      }
      const cost = plotUnlockCost(plot);
      if (!canAfford(state, cost)) {
        return notAffordable(state, `the ${PLOTS[plot].butterfly} plot`, cost);
      }
      return finish(updatePlot(spend(state, cost), plot, { unlocked: true }));
    }

    case 'BUY_SEED': {
      const { plot } = action;
      if (!state.plots[plot].unlocked) return state;
      const cost = seedCost(state, plot);
      if (!canAfford(state, cost)) {
        return notAffordable(state, `${plot} seeds`, cost);
      }
      return updatePlot(spend(state, cost), plot, {
        seeds: state.plots[plot].seeds + 1,
      });
    }

    case 'PLANT': {
      const { plot } = action;
      const current = state.plots[plot];
      if (!current.unlocked || current.seeds < 1) return state;
      const cost = plantCost(state, plot);
      if (!canAfford(state, cost)) {
        return notAffordable(state, `planting ${plot}`, cost);
      }
      return finish(
        updatePlot(spend(state, cost), plot, {
          seeds: current.seeds - 1,
          plants: current.plants + 1,
        })
      );
    }

    case 'RELEASE': {
      const { plot } = action;
      const current = state.plots[plot];
      const cost = releaseCost(state, plot);
      if (Math.floor(current.butterflies) < cost) {
        return withLog(
          state,
          'warning',
          `Releasing ${PLOTS[plot].butterfly} butterflies needs ${formatNumber(cost)} of them.`
        );
      }
      return finish(
        updatePlot(state, plot, {
          butterflies: current.butterflies - cost,
          kaleidoscopes: current.kaleidoscopes + 1,
        })
      );
    }

    case 'EXPAND_GARDEN': {
      const { label, cost } = nextExpansion(state);
      if (!canAfford(state, cost)) {
        return notAffordable(state, `the ${label}`, cost);
      }
      const next = {
        ...spend(state, cost),
        gardenExpansions: state.gardenExpansions + 1,
      };
      return finish(
        withLog(
          next,
          'event',
          `🌼 The garden grows: the ${label} is planted. Room for ${formatNumber(gardenRoom(next))} groups.`
        )
      );
    }

    case 'RELEASE_ALL': {
      let next = state;
      for (const plot of PLOT_IDS) {
        if (!next.plots[plot].unlocked) continue;
        if (action.band && PLOTS[plot].band !== action.band) continue;
        for (let guard = 0; guard < 1_000; guard++) {
          const p = next.plots[plot];
          const cost = releaseCost(next, plot);
          if (Math.floor(p.butterflies) < cost) break;
          next = updatePlot(next, plot, {
            butterflies: p.butterflies - cost,
            kaleidoscopes: p.kaleidoscopes + 1,
          });
        }
      }
      return next === state ? state : finish(next);
    }

    case 'HIRE_GNOME': {
      if (!hasUpgrade(state, 'gnomeVillage')) return state;
      if (state.population >= housing(state)) {
        return withLog(state, 'warning', 'No room: build more housing first.');
      }
      const cost = hireCost(state);
      if (!canAfford(state, cost)) {
        return notAffordable(state, 'a gnome', cost);
      }
      return finish({
        ...spend(state, cost),
        population: state.population + 1,
      });
    }

    case 'ASSIGN_JOB': {
      const { job, delta } = action;
      if (!isJobAvailable(state, job)) return state;
      const count = state.jobs[job];
      if (delta < 0) {
        if (count <= 0) return state;
      } else {
        if (unemployed(state) <= 0) {
          return withLog(state, 'warning', 'No unemployed gnomes to assign.');
        }
        if (count >= jobSlots(state, job)) {
          const building = JOBS[job].building!;
          return withLog(
            state,
            'warning',
            `Every ${BUILDINGS[building].label} slot is full: build another.`
          );
        }
      }
      return { ...state, jobs: { ...state.jobs, [job]: count + delta } };
    }

    case 'OPEN_CHRYSALIS': {
      const p = state.plots[action.plot];
      if (!p.unlocked || readyChrysalises(p) < 1) return state;
      const opened = Math.max(1, p.chrysalises * CHRYSALIS.clickShare);
      const bonus = CHRYSALIS.clickBonusSec * gardenIncome(state);
      return finish({
        ...updatePlot(state, action.plot, {
          butterflies: p.butterflies + opened,
          ...(p.ready > 0
            ? { ready: p.ready - 1 }
            : { readyIn: CHRYSALIS.readySec }),
        }),
        resources: {
          ...state.resources,
          crystalis: state.resources.crystalis + bonus,
        },
        stats: {
          ...state.stats,
          butterfliesHatched: state.stats.butterfliesHatched + opened,
          crystalisEarned: state.stats.crystalisEarned + bonus,
          chrysalisesOpened: state.stats.chrysalisesOpened + 1,
        },
      });
    }

    case 'TRADE':
      return finish(trade(state, action.good, action.amount));

    case 'FILL_ORDER': {
      const order = state.market.order;
      if (!order || !canFillOrder(state)) return state;
      const { good, amount, reward } = order;
      const paid = spend(state, { [good]: amount });
      return finish(
        withLog(
          {
            ...paid,
            resources: {
              ...paid.resources,
              crystalis: paid.resources.crystalis + reward,
            },
            stats: {
              ...paid.stats,
              crystalisEarned: paid.stats.crystalisEarned + reward,
            },
            market: {
              ...paid.market,
              order: null,
              trades: paid.market.trades + 1,
            },
          },
          'event',
          `📜 Order filled: ${formatNumber(amount)} ${RESOURCES[good].label} for ${formatNumber(reward)} ${RESOURCES.crystalis.label}.`
        )
      );
    }

    case 'BUY_BLENDS': {
      let next = state;
      let bought = 0;
      for (const id of availableBlends(state)) {
        const { cost } = UPGRADES[id];
        if (!canAfford(next, cost)) break;
        next = { ...spend(next, cost), upgrades: [...next.upgrades, id] };
        bought++;
      }
      if (bought === 0) return state;
      return finish(
        withLog(
          next,
          'info',
          `Bought ${bought} Nectar ${bought === 1 ? 'blend' : 'blends'}.`
        )
      );
    }

    case 'BUILD': {
      const def = BUILDINGS[action.building];
      if (!meetsRequirement(state, def.requires)) return state;
      const cost = buildingCost(state, action.building);
      if (!canAfford(state, cost)) {
        return notAffordable(state, `a ${def.label}`, cost);
      }
      const wanted = Math.min(action.count ?? 1, MAX_BULK_BUILD);
      let built = state;
      for (let n = 0; n < wanted; n++) {
        const next = buildingCost(built, action.building);
        if (!canAfford(built, next)) break;
        const spent = spend(built, next);
        built = {
          ...spent,
          buildings: {
            ...spent.buildings,
            [action.building]: spent.buildings[action.building] + 1,
          },
        };
      }
      return finish(built);
    }

    case 'BUY_UPGRADE': {
      const def = UPGRADES[action.upgrade];
      if (hasUpgrade(state, action.upgrade)) return state;
      if (!meetsRequirement(state, def.requires)) return state;
      if (!canAfford(state, def.cost)) {
        return notAffordable(state, def.label, def.cost);
      }
      return finish(
        withLog(
          {
            ...spend(state, def.cost),
            upgrades: [...state.upgrades, action.upgrade],
          },
          'info',
          `Bought ${def.label}.`
        )
      );
    }

    case 'CHOOSE_DEITY': {
      if (!hasUpgrade(state, 'shrine') || state.devotion.deity) return state;
      const deity = DEITIES[action.deity];
      return finish(
        withLog(
          {
            ...state,
            devotion: {
              ...emptyDevotion(),
              deity: action.deity,
              renounced: state.devotion.renounced,
              wondersBuilt: state.devotion.wondersBuilt,
              followed: [
                ...new Set([...state.devotion.followed, action.deity]),
              ],
            },
          },
          'event',
          `You follow ${deity.name}, ${deity.title}. Assign Wonder Builders to raise the ${deity.wonder}.`
        )
      );
    }

    case 'MAKE_OFFERING': {
      const deity = state.devotion.deity;
      const cost = offeringCost(state);
      if (!deity || !cost) return state;
      if (!canAfford(state, cost)) {
        return notAffordable(
          state,
          `an offering to ${DEITIES[deity].name}`,
          cost
        );
      }
      const level = state.devotion.level + 1;
      const lines = OFFERING_LINES[deity];
      const line = lines[(level - 1) % lines.length].replace(
        '{gift}',
        describeCost(cost)
      );
      let next = withLog(
        { ...spend(state, cost), devotion: { ...state.devotion, level } },
        'event',
        `🙏 ${line} Devotion ${level}/${DEVOTION.maxLevel}.`
      );
      // Every 10 levels, the deity's upgrade arrives on its own.
      if ((DEVOTION_LEVELS as readonly number[]).includes(level)) {
        const id = devotionUpgradeId(deity, level as DevotionLevel);
        next = withLog(
          { ...next, upgrades: [...next.upgrades, id] },
          'event',
          `✨ ${DEITIES[deity].name} grants ${UPGRADES[id].label}! ${UPGRADES[id].description}`
        );
      }
      return finish(next);
    }

    case 'RENOUNCE_DEITY': {
      const current = state.devotion.deity;
      if (!current) return state;
      const cost = renounceCost(state);
      if (!canAfford(state, cost)) {
        return notAffordable(state, 'renouncing your deity', cost);
      }
      return finish(
        withLog(
          {
            ...spend(state, cost),
            jobs: { ...state.jobs, builder: 0 },
            // Whatever they were in the middle of ends too.
            events: {
              ...state.events,
              active: state.events.active.filter((e) => !EVENTS[e.id].deity),
            },
            // The wonder's gift and devotion upgrades go with the deity.
            upgrades: state.upgrades.filter(
              (id) =>
                id !== wonderUpgradeId(current) &&
                UPGRADES[id].devotion !== current
            ),
            devotion: {
              ...emptyDevotion(),
              renounced: state.devotion.renounced + 1,
              wondersBuilt: state.devotion.wondersBuilt,
              followed: state.devotion.followed,
            },
          },
          'warning',
          `You renounce ${DEITIES[current].name}. The shrine stands empty.`
        )
      );
    }

    case 'NEW_SEASON': {
      const { deity } = state.devotion;
      if (!deity || !canStartSeason(state)) return state;
      const fresh = createInitialState(state.rngSeed);
      const count = state.seasons.count + 1;
      return finish(
        withLog(
          {
            ...fresh,
            achievements: state.achievements,
            stats: state.stats,
            settings: state.settings,
            golden: state.golden,
            journey: state.journey,
            trader: state.trader,
            // A trader who has moved in is still there, stall and all.
            upgrades: isResident(state.trader.keepsakes) ? ['tradingPost'] : [],
            lastSaved: state.lastSaved,
            logSeq: state.logSeq,
            market: { ...fresh.market, trades: state.market.trades },
            devotion: {
              ...fresh.devotion,
              wondersBuilt: state.devotion.wondersBuilt,
              followed: state.devotion.followed,
            },
            seasons: {
              count,
              blessings: [...state.seasons.blessings, deity],
            },
          },
          'event',
          `🌱 Season ${count + 1} begins. ${DEITIES[deity].name}'s season reward is yours forever: ${seasonReward(deity, seasonsWith(state, deity) + 1).description} Progress keeps a record.`
        )
      );
    }

    case 'OPEN_GOLDEN':
      return finish(openGolden(state));

    case 'DISMISS_GOLDEN':
      return { ...state, golden: { ...state.golden, reveal: null } };

    case 'SPEND_DUST':
      return finish(spendDust(state, action.plot));

    case 'SEND_MONARCHS':
      return finish(depart(state, action.way));

    case 'OPEN_MAIL':
      return finish(openMail(state));

    case 'BUY_FIND':
      return finish(buyFind(state, action.find, action.plot));

    case 'BUY_KEEPSAKE':
      return finish(buyKeepsake(state));

    case 'CLICK_SIGHTING':
      return finish(clickSighting(state));

    case 'LOAD':
      return normalizeJobs(action.state);

    case 'RESET':
      return createInitialState(action.seed);

    case 'DISMISS_OFFLINE':
      return { ...state, offlineSummary: null };

    case 'SET_NUMBER_FORMAT':
      return {
        ...state,
        settings: { ...state.settings, numberFormat: action.value },
      };

    case 'SET_THEME':
      return {
        ...state,
        settings: { ...state.settings, theme: action.value },
      };

    case 'SET_GARDEN_LOOK':
      return {
        ...state,
        settings: { ...state.settings, gardenLook: action.value },
      };
    case 'SET_FONT':
      return {
        ...state,
        settings: { ...state.settings, font: action.value },
      };

    case 'SET_TEXT_SIZE':
      return {
        ...state,
        settings: { ...state.settings, textSize: action.value },
      };

    case 'TOGGLE_BAND': {
      const folded = state.settings.collapsedBands;
      return {
        ...state,
        settings: {
          ...state.settings,
          collapsedBands: folded.includes(action.band)
            ? folded.filter((b) => b !== action.band)
            : [...folded, action.band],
        },
      };
    }

    case 'SKIP':
      return catchUp(state, action.seconds);

    case 'MARK_SAVED':
      return { ...state, lastSaved: action.at };

    case 'DEV':
      return finish(applyDev(state, action));

    case 'CHEAT':
      return {
        ...state,
        resources: {
          ...state.resources,
          [action.resource]: state.resources[action.resource] + action.amount,
        },
      };
  }
};
