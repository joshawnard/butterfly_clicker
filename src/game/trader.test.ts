import { TIMING } from './config';
import { rarePicture } from './rareArt';
import { FINDS, FIND_IDS, FindId, KEEPSAKE_IDS, TRADER } from './rareGoods';
import { RARE_POSTCARD_IDS } from './journeyRoute';
import { catchUp } from './offline';
import { gameReducer } from './reducer';
import { deserialize, serialize } from './save';
import { gardenIncome, modified, resourceCap } from './selectors';
import { DeepPartial, GameState, makeState } from './state';
import { passTrader, possibleFinds, traderStarted } from './trader';
import { gardenDecor, stallLeft } from './decor';

const CRAFTS = [
  'gnomeVillage',
  'tradingPost',
  'riverbankDigging',
  'geodeSifting',
  'wormFarming',
  'gemCutting',
  'soilMixing',
  'pottery',
];
const full = { geodes: 1e9, prisms: 1e9, clay: 1e9, clayPots: 1e9 };

/** A garden the trader knows everything about, with full stores. */
const garden = (patch: DeepPartial<GameState> = {}) => {
  const s = makeState({
    plots: {
      milkweed: {
        unlocked: true,
        plants: 5,
        kaleidoscopes: 10,
        butterflies: 1e6,
      },
    },
    upgrades: CRAFTS as never,
    resources: { ...full, wormCastings: 1e9, richLoam: 1e9 },
    ...patch,
  });
  return s;
};
const stall = (finds: FindId[], more: DeepPartial<GameState> = {}) =>
  garden({
    trader: {
      visit: { left: 9_000, finds, keepsake: null },
    },
    ...more,
  });
const buy = (s: GameState, find: FindId, plot?: 'milkweed') =>
  gameReducer(s, { type: 'BUY_FIND', find, plot });
const passed = (s: GameState, seconds: number, away = false) => {
  const next = { ...s };
  passTrader(next, seconds, away);
  return next;
};
const HOUR = 3_600;

describe('visits', () => {
  test('wait for the Trading Post and something to pay with', () => {
    expect(traderStarted(makeState())).toBe(false);
    expect(passed(makeState(), 1e6).trader.visit).toBeNull();
    expect(traderStarted(garden())).toBe(true);
    expect(possibleFinds(garden())).toEqual([...FIND_IDS]);
  });

  test('one rare find and a keepsake, for a day, every two or three', () => {
    const before = passed(garden(), TRADER.firstSec - 1);
    expect(before.trader.visit).toBeNull();
    const here = passed(before, 1);
    expect(here.trader.visit!.finds).toHaveLength(1);
    expect(here.trader.visit!.keepsake).not.toBeNull();
    expect(here.trader.visit!.left).toBe(TRADER.staySec);
    expect(here.trader.nextIn).toBeGreaterThanOrEqual(48 * HOUR);
    expect(here.trader.nextIn).toBeLessThanOrEqual(72 * HOUR);
    const gone = passed(here, TRADER.staySec);
    expect(gone.trader.visit).toBeNull();
    const again = passed(gone, gone.trader.nextIn);
    expect(again.trader.visit!.finds).not.toEqual(here.trader.visit!.finds);
  });

  test('five keepsakes bring two finds, and ten a visit every day', () => {
    const regular = passed(
      garden({ trader: { keepsakes: KEEPSAKE_IDS.slice(0, 5) } }),
      TRADER.firstSec
    );
    expect(new Set(regular.trader.visit!.finds).size).toBe(2);
    const resident = passed(
      garden({ trader: { keepsakes: [...KEEPSAKE_IDS] } }),
      TRADER.firstSec
    );
    expect(resident.trader.visit!.keepsake).toBeNull();
    expect(resident.trader.nextIn).toBe(24 * HOUR);
  });

  test('they never leave while you are away', () => {
    const back = passed(garden(), 400 * HOUR, true);
    expect(back.trader.visit!.left).toBe(TRADER.graceSec);
    // Nor do they stay longer because of it.
    const nearly = stall(['silk'], {});
    nearly.trader = {
      ...nearly.trader,
      visit: { ...nearly.trader.visit!, left: 60 },
    };
    expect(passed(nearly, 9_999, true).trader.visit!.left).toBe(60);
    expect(passed(nearly, 60).trader.visit).toBeNull();
  });

  test('time away past the usual limit still brings them', () => {
    const s = catchUp(
      garden({ trader: { nextIn: TIMING.maxOfflineSec + HOUR } }),
      TIMING.maxOfflineSec + 2 * HOUR
    );
    expect(s.trader.visit).not.toBeNull();
    expect(s.offlineSummary!.traderCame).toBe(true);
  }, 20_000);
});

describe('rare finds', () => {
  test('cost a share of two stores, and sell once', () => {
    const s = stall(['silk'], { golden: { ripeness: 5 } });
    const next = buy(s, 'silk');
    expect(s.resources.geodes - next.resources.geodes).toBe(
      Math.ceil(resourceCap(s, 'geodes') * 0.3)
    );
    expect(next.resources.crystalis).toBe(s.resources.crystalis);
    expect(next.golden.ripeness).toBeGreaterThan(5);
    expect(next.trader.visit!.finds).toEqual([]);
    expect(buy(next, 'silk').resources).toEqual(next.resources);
  });

  test('need the materials, and a use', () => {
    const poor = stall(['dustJar'], { resources: { richLoam: 0 } });
    expect(buy(poor, 'dustJar').golden).toEqual(poor.golden);
    const ripe = stall(['silk'], { golden: { ripeness: 1e9 } });
    expect(buy(ripe, 'silk').resources).toEqual(ripe.resources);
  });

  test('the compass halves this flight, or the next', () => {
    const waiting = buy(stall(['compass']), 'compass');
    expect(waiting.trader.compass).toBe(true);
    const send = { type: 'SEND_MONARCHS', way: 'wind' } as const;
    const normal = gameReducer(garden(), send).journey.leg!.left;
    const quick = gameReducer(waiting, send);
    expect(quick.journey.leg!.left).toBe(normal / 2);
    expect(quick.trader.compass).toBe(false);
    const flying = buy(gameReducer(stall(['compass']), send), 'compass');
    expect(flying.journey.leg!.left).toBe(normal / 2);
    expect(flying.trader.compass).toBe(false);
  });

  test('the map finds a missing rare postcard, and then none are left', () => {
    const [last, ...had] = RARE_POSTCARD_IDS;
    const next = buy(
      stall(['oldMap'], { journey: { postcards: [...had] } }),
      'oldMap'
    );
    expect(next.journey.postcards).toContain(last);
    expect(possibleFinds(next)).not.toContain('oldMap');
  });

  test('the tin, the bell and the jar', () => {
    const s = stall(['seedTin', 'bell', 'dustJar']);
    // Some need a plot chosen.
    expect(buy(s, 'seedTin').plots).toEqual(s.plots);
    expect(buy(s, 'seedTin', 'milkweed').plots.milkweed.plants).toBe(10);
    expect(buy(s, 'dustJar').golden.dust).toBe(2);
    const blessed = buy(s, 'bell', 'milkweed');
    expect(
      blessed.events.active.some((e) => e.plot === 'milkweed') ||
        blessed.plots.milkweed.butterflies > 1e6
    ).toBe(true);
  });
});

describe('keepsakes', () => {
  const all = [...KEEPSAKE_IDS];
  const last = garden({
    trader: {
      keepsakes: all.slice(0, 9),
      visit: { left: 900, finds: [], keepsake: all[9] },
    },
  });

  test('each does a little, and a full set triples them', () => {
    const plain = garden();
    const one = garden({ trader: { keepsakes: ['pearl'] } });
    expect(gardenIncome(one)).toBeCloseTo(gardenIncome(plain) * 1.03);
    const set = gameReducer(last, { type: 'BUY_KEEPSAKE' });
    expect(set.trader.keepsakes).toEqual(all);
    expect(set.trader.nextIn).toBeLessThanOrEqual(24 * HOUR);
    expect(modified(set, 'clickPower', 1)).toBeCloseTo(
      modified(plain, 'clickPower', 1) * 1.15
    );
    expect(modified(set, 'emergeRate', 1)).toBeCloseTo(1 / 0.85);
    // Against the same garden, as buying it all earned milestones too.
    const without = { ...set, trader: { ...set.trader, keepsakes: [] } };
    expect(modified(set, 'gardenIncome', 1)).toBeCloseTo(
      modified(without, 'gardenIncome', 1) * 1.09 * 1.5
    );
  });

  test('carry into a new season, where a settled trader is open at once', () => {
    const plots = Object.fromEntries(
      Object.keys(last.plots).map((id) => [id, { unlocked: true }])
    );
    const done = (keepsakes: typeof all) =>
      gameReducer(
        garden({
          plots,
          trader: { keepsakes },
          devotion: { deity: 'sun', complete: true, wondersBuilt: ['sun'] },
        }),
        { type: 'NEW_SEASON' }
      );
    expect(done(['pearl']).trader.keepsakes).toEqual(['pearl']);
    expect(done(['pearl']).upgrades).toEqual([]);
    expect(done(all).upgrades).toEqual(['tradingPost']);
  });
});

test('saves keep it, and drop anything odd', () => {
  const s = stall(['bell', 'oldMap']);
  expect(deserialize(serialize(s)).trader).toEqual({
    ...s.trader,
    visit: { ...s.trader.visit, finds: ['oldMap', 'bell'] },
  });
  const odd = garden({
    trader: {
      keepsakes: ['pearl', 'pearl', 'crown'],
      visit: { left: 1e9, finds: ['sword'], keepsake: 'pearl' },
    },
  } as never);
  expect(deserialize(serialize(odd)).trader).toMatchObject({
    keepsakes: ['pearl'],
    visit: { left: TRADER.staySec, finds: [], keepsake: null },
  });
  const old = JSON.parse(serialize(garden()));
  delete old.trader;
  expect(deserialize(JSON.stringify(old)).trader.nextIn).toBe(TRADER.firstSec);
});

test('everything is painted, and the stall has a place to itself', () => {
  for (const id of [...FIND_IDS, ...KEEPSAKE_IDS])
    expect(rarePicture(id).data.some((v) => v > 0)).toBe(true);
  expect(Object.keys(FINDS)).toEqual([...FIND_IDS]);
  for (let seed = 1; seed < 60; seed++) {
    const at = stallLeft(seed);
    const pieces = gardenDecor(
      seed,
      9,
      ['puddlingDishes', 'prismLanterns'] as never,
      0,
      true
    );
    for (const { left } of pieces)
      expect(Math.abs(left - at)).toBeGreaterThan(8);
  }
});
