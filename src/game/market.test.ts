import { MARKET, PLOT_IDS } from './config';
import {
  STALL_HEIGHT,
  STALL_LAYERS,
  STALL_PALETTE,
  STALL_WIDTH,
} from './marketSprites';
import { gameReducer } from './reducer';
import { migrate } from './save';
import {
  bestDeal,
  buyPrice,
  grossProduction,
  marketGoods,
  marketStock,
  maxBuy,
  maxSell,
  nectarIncome,
  resourceCap,
  sellPrice,
  usualPrice,
} from './selectors';
import { DeepPartial, GameState, makeState } from './state';
import { advanceBy } from './tick';

const unlocked = (n: number) =>
  Object.fromEntries(
    PLOT_IDS.slice(0, n).map((id) => [id, { unlocked: true }])
  );

const open = (patch: DeepPartial<GameState> = {}) =>
  makeState({
    plots: unlocked(6),
    upgrades: ['gnomeVillage', 'riverbankDigging', 'tradingPost'],
    resources: { crystalis: 1e7 },
    ...patch,
  });

const quiet = { events: false };

describe('the Trading Post', () => {
  test('opens after the village and the 5th species', () => {
    expect(marketGoods(makeState({ plots: unlocked(6) }))).toEqual([]);
    const s = open();
    expect(marketGoods(s)).toEqual(
      expect.arrayContaining(['fertilizer', 'water', 'mushrooms', 'clay'])
    );
    // Undiscovered goods aren't on sale yet.
    expect(marketGoods(s)).not.toContain('prisms');
  });

  test('a unit costs the Nectar you earn while your gnomes make one', () => {
    const s = open({
      plots: { cabbage: { kaleidoscopes: 20 } },
      population: 20,
      buildings: { gnomeHut: 5 },
      jobs: { composter: 10 },
    });
    const rate = grossProduction(s, 'fertilizer');
    expect(rate).toBeGreaterThan(1);
    expect(buyPrice(s, 'fertilizer')).toBeCloseTo(nectarIncome(s) / rate);
    // More composters make Fertilizer cheaper.
    const more = open({
      plots: { cabbage: { kaleidoscopes: 20 } },
      population: 20,
      buildings: { gnomeHut: 5 },
      jobs: { composter: 20 },
    });
    expect(buyPrice(more, 'fertilizer')).toBeLessThan(
      buyPrice(s, 'fertilizer')
    );
    // Goods nobody makes are priced as if made at 1 a second.
    expect(buyPrice(s, 'clay')).toBeCloseTo(nectarIncome(s) / MARKET.minRate);
    expect(sellPrice(s, 'fertilizer')).toBeCloseTo(
      buyPrice(s, 'fertilizer') * 0.25
    );
  });

  test('events move prices', () => {
    const rain = open({
      events: { active: [{ id: 'rainstorm', remaining: 60 }] },
    });
    expect(buyPrice(rain, 'water')).toBeCloseTo(buyPrice(open(), 'water') / 2);
    const wasps = open({
      events: { active: [{ id: 'waspRaid', remaining: 60 }] },
    });
    expect(buyPrice(wasps, 'mushrooms')).toBeCloseTo(
      buyPrice(open(), 'mushrooms') * 1.5
    );
    const fest = open({
      events: { active: [{ id: 'festival', remaining: 60 }] },
    });
    expect(sellPrice(fest, 'clay')).toBeCloseTo(buyPrice(fest, 'clay') * 0.4);
  });

  test('stock is a tenth of your storage and refills over 10 minutes', () => {
    const s = open({ market: { stock: { water: 0 } } });
    expect(marketStock(open(), 'water')).toBe(
      Math.floor(0.1 * resourceCap(s, 'water'))
    );
    expect(marketStock(s, 'water')).toBe(0);
    const later = advanceBy(s, 300, quiet);
    expect(later.market.stock.water).toBeCloseTo(0.5, 1);
    expect(advanceBy(later, 400, quiet).market.stock.water).toBe(1);
  });

  test('prices drift every 10 minutes, within ±30%, the same for a seed', () => {
    const s = open();
    const early = advanceBy(s, 500, quiet);
    expect(early.market.drift).toEqual(s.market.drift);
    const later = advanceBy(s, 3_000, quiet);
    expect(later.market.drift).not.toEqual(s.market.drift);
    for (const d of Object.values(later.market.drift)) {
      expect(d).toBeGreaterThanOrEqual(0.7);
      expect(d).toBeLessThanOrEqual(1.3);
    }
    expect(advanceBy(s, 3_000, quiet).market.drift).toEqual(later.market.drift);
  });

  test('without the Trading Post, the market stands still', () => {
    const s = makeState({ market: { stock: { water: 0 } } });
    expect(advanceBy(s, 2_000, quiet).market).toEqual(s.market);
  });

  test('the best deal is the good furthest below its usual price', () => {
    const s = open({
      market: { drift: { water: 0.8, clay: 0.9, fertilizer: 1.2 } },
    });
    expect(bestDeal(s)).toBe('water');
    expect(bestDeal(open())).toBeNull();
    expect(buyPrice(s, 'water') / usualPrice(s, 'water')).toBeCloseTo(0.8);
  });
});

describe('trading', () => {
  test('buying spends Nectar, fills your store and draws down stock', () => {
    const s = open();
    const price = buyPrice(s, 'water');
    const after = gameReducer(s, { type: 'TRADE', good: 'water', amount: 10 });
    expect(after.resources.water).toBe(s.resources.water + 10);
    expect(after.resources.crystalis).toBeCloseTo(
      s.resources.crystalis - price * 10
    );
    expect(marketStock(after, 'water')).toBe(marketStock(s, 'water') - 10);
    expect(after.market.trades).toBe(1);
  });

  test('Max buys the least of stock, room and what you can pay for', () => {
    const rich = open();
    expect(maxBuy(rich, 'water')).toBe(marketStock(rich, 'water'));
    const full = open({ resources: { crystalis: 1e7, water: 495 } });
    expect(maxBuy(full, 'water')).toBe(5);
    const poor = open({
      resources: { crystalis: buyPrice(rich, 'water') * 3.5 },
    });
    expect(maxBuy(poor, 'water')).toBe(3);
    const after = gameReducer(full, {
      type: 'TRADE',
      good: 'water',
      amount: Infinity,
    });
    expect(after.resources.water).toBe(500);
  });

  test('selling is limited only by what you have', () => {
    const s = open({ resources: { crystalis: 0, clay: 40 } });
    const after = gameReducer(s, {
      type: 'TRADE',
      good: 'clay',
      amount: -Infinity,
    });
    expect(after.resources.clay).toBe(0);
    expect(after.resources.crystalis).toBeCloseTo(sellPrice(s, 'clay') * 40);
    expect(
      gameReducer(after, { type: 'TRADE', good: 'clay', amount: -10 })
    ).toEqual(after);
  });

  test("selling is paid from the trader's purse: a minute of income", () => {
    const s = open({ resources: { crystalis: 0, water: 500, clay: 200 } });
    const purse = MARKET.purseSec * nectarIncome(s);
    const sold = gameReducer(s, {
      type: 'TRADE',
      good: 'clay',
      amount: -Infinity,
    });
    expect(sold.resources.crystalis).toBeLessThanOrEqual(purse + 1e-6);
    expect(maxSell(sold, 'clay')).toBe(0);
    expect(sold.market.purse).toBeCloseTo(1 - sold.resources.crystalis / purse);
    // The purse refills over 10 minutes.
    expect(advanceBy(sold, 600, quiet).market.purse).toBe(1);
  });

  test('selling everything you make earns far less than the garden', () => {
    // A late-ish village: lots of composters and water carriers.
    const s = open({
      plots: { cabbage: { kaleidoscopes: 40 } },
      population: 60,
      buildings: { gnomeHut: 15, compostBin: 200, waterTrough: 200 },
      jobs: { composter: 30, waterCarrier: 30 },
      resources: { crystalis: 0, fertilizer: 1e5, water: 1e5 },
    });
    // Ten minutes of selling both, then the purse is spent until it refills.
    let t = s;
    for (const good of ['fertilizer', 'water'] as const) {
      t = gameReducer(t, { type: 'TRADE', good, amount: -Infinity });
    }
    expect(t.resources.crystalis).toBeLessThanOrEqual(
      MARKET.purseSec * nectarIncome(s) + 1e-6
    );
  });

  test('buying then selling always loses Nectar', () => {
    const s = open();
    const bought = gameReducer(s, { type: 'TRADE', good: 'clay', amount: 10 });
    const sold = gameReducer(bought, {
      type: 'TRADE',
      good: 'clay',
      amount: -10,
    });
    expect(sold.resources.crystalis).toBeLessThan(s.resources.crystalis);
  });

  test("closed or undiscovered goods can't be traded", () => {
    const unchanged = (s: GameState, good: 'water' | 'prisms') => {
      const after = gameReducer(s, { type: 'TRADE', good, amount: 5 });
      expect(after.resources).toEqual(s.resources);
      expect(after.market).toEqual(s.market);
    };
    unchanged(makeState({ resources: { crystalis: 1e7 } }), 'water');
    unchanged(open(), 'prisms');
  });

  test('100 trades make you a Market Regular', () => {
    let s = open({ resources: { crystalis: 1e9, clay: 200 } });
    for (let i = 0; i < 100; i++) {
      s = gameReducer(s, { type: 'TRADE', good: 'clay', amount: -1 });
    }
    expect(s.achievements).toEqual(
      expect.arrayContaining(['openForBusiness', 'marketRegular'])
    );
  });
});

describe('saves', () => {
  test('an old save without a market loads with a fresh one', () => {
    const { market: _gone, ...old } = makeState();
    const s = migrate({ ...old, version: 4 });
    expect(s.market.trades).toBe(0);
    expect(s.market.stock.water).toBe(1);
  });

  test('bad market values are cleaned up', () => {
    const s = migrate({
      ...makeState(),
      version: 4,
      market: {
        drift: { water: 9 },
        stock: { clay: -3 },
        nextShift: 'x',
        trades: 2.7,
      },
    });
    expect(s.market.drift.water).toBe(1.3);
    // Nonsense resets to full; too much is clamped.
    expect(s.market.stock.clay).toBe(1);
    expect(s.market.stock.water).toBe(1);
    expect(s.market.nextShift).toBe(MARKET.shiftSec);
    expect(s.market.trades).toBe(2);
  });
});

describe('the stall sprite', () => {
  test('every layer is a 32×24 grid using only defined colours', () => {
    for (const rows of Object.values(STALL_LAYERS)) {
      expect(rows).toHaveLength(STALL_HEIGHT);
      for (const row of rows) {
        expect(row).toHaveLength(STALL_WIDTH);
        for (const ch of row) {
          if (ch !== '.') expect(STALL_PALETTE[ch]).toBeDefined();
        }
      }
    }
  });
});
