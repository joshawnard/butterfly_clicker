import { GNOME_UPKEEP, GROWTH, PLOTS, POLLINATOR_BONUS } from './config';
import { gameReducer } from './reducer';
import {
  caterpillarCap,
  gardenIncome,
  happiness,
  resourceCap,
  resourceRates,
} from './selectors';
import { makeState } from './state';
import { advance, advanceBy } from './tick';

const noEvents = { events: false };

/** Every released group adds POLLINATOR_BONUS to garden income. */
const pollen = (groups: number) => 1 + POLLINATOR_BONUS * groups;

describe('garden income', () => {
  test('is derived from butterfly groups per plot', () => {
    const s = makeState({
      plots: {
        cabbage: { unlocked: true, kaleidoscopes: 3 },
        fennel: { unlocked: true, kaleidoscopes: 1 },
      },
    });
    const income =
      (3 * PLOTS.cabbage.incomePerKaleidoscope +
        PLOTS.fennel.incomePerKaleidoscope) *
      pollen(4);
    expect(gardenIncome(s)).toBeCloseTo(income);
    expect(advance(s, 1, noEvents).resources.crystalis).toBeCloseTo(income);
  });

  test('every group, even a common one, nudges all income up', () => {
    const s = makeState({
      plots: {
        cabbage: { unlocked: true, kaleidoscopes: 1 },
        nickerbean: { unlocked: true, kaleidoscopes: 10 },
      },
    });
    const more = makeState({
      plots: {
        cabbage: { unlocked: true, kaleidoscopes: 2 },
        nickerbean: { unlocked: true, kaleidoscopes: 10 },
      },
    });
    const gain = gardenIncome(more) / gardenIncome(s) - 1;
    expect(gain).toBeGreaterThan(POLLINATOR_BONUS * 0.9);
  });

  test('upgrades and achievements multiply it', () => {
    const s = makeState({
      upgrades: ['gardenPaths'],
      achievements: ['firstSprout'],
      plots: { cabbage: { unlocked: true, kaleidoscopes: 10 } },
    });
    expect(gardenIncome(s)).toBeCloseTo(10 * 1.25 * 1.02 * pollen(10));
  });
});

describe('B2/B10: income does not depend on how often ticks arrive', () => {
  test('one 10s step equals ten 1s steps', () => {
    const s = makeState({
      plots: { cabbage: { unlocked: true, kaleidoscopes: 5 } },
    });
    let small = s;
    for (let i = 0; i < 10; i++) small = advance(small, 1, noEvents);
    const big = advanceBy(s, 10, noEvents);
    expect(big.resources.crystalis).toBeCloseTo(small.resources.crystalis);
  });

  test('a click between ticks is kept (no lost updates)', () => {
    let s = makeState({
      plots: { cabbage: { unlocked: true, kaleidoscopes: 5 } },
      achievements: ['firstRelease', 'released.cabbage.1'],
    });
    s = gameReducer(s, { type: 'TICK', dt: 0.5 });
    s = gameReducer(s, { type: 'MINE', resource: 'crystalis' });
    s = gameReducer(s, { type: 'TICK', dt: 0.5 });
    // income/s for 1s, plus one click of 1 + 5% of income
    const income = 5 * 1.03 * pollen(5);
    expect(s.resources.crystalis).toBeCloseTo(income + 1 + 0.05 * income);
  });
});

describe('plots', () => {
  const planted = makeState(
    {
      resources: { water: 500 },
      plots: { cabbage: { unlocked: true, plants: 2 } },
    },
    7
  );

  test('caterpillars grow about plants × 0.5 per second', () => {
    const s = advance(planted, 1, noEvents);
    expect(s.plots.cabbage.caterpillars).toBeGreaterThan(0.9 * 0.98);
    expect(s.plots.cabbage.caterpillars).toBeLessThan(1.1);
  });

  test('B5: caterpillars never pass the cap', () => {
    const s = advanceBy(planted, 600, noEvents);
    expect(s.plots.cabbage.caterpillars).toBeLessThanOrEqual(
      caterpillarCap(s, 'cabbage')
    );
  });

  test('butterflies hatch steadily, with no jackpots', () => {
    let s = makeState({
      resources: { water: 500 },
      plots: { cabbage: { unlocked: true, plants: 1, caterpillars: 10 } },
    });
    const counts: number[] = [];
    for (let i = 0; i < 5; i++) {
      s = advance(s, 1, noEvents);
      counts.push(s.plots.cabbage.butterflies);
    }
    const gains = counts.map((c, i) => c - (counts[i - 1] ?? 0));
    for (const gain of gains) expect(gain).toBeCloseTo(0.2, 1);
  });

  test('B1: butterflies and caterpillars live in plot state', () => {
    const s = advanceBy(planted, 60, noEvents);
    expect(s.plots.cabbage.butterflies).toBeGreaterThan(0);
    expect(s.stats.butterfliesHatched).toBeCloseTo(s.plots.cabbage.butterflies);
  });

  test('locked or empty plots do nothing', () => {
    const s = advanceBy(
      makeState({ plots: { cabbage: { plants: 3 } } }),
      10,
      noEvents
    );
    expect(s.plots.cabbage.caterpillars).toBe(0);
  });

  test('the same seed gives the same result', () => {
    expect(advanceBy(planted, 30, noEvents)).toEqual(
      advanceBy(planted, 30, noEvents)
    );
  });
});

describe('water', () => {
  test('plants drink water', () => {
    const s = advanceBy(
      makeState({
        resources: { water: 10 },
        plots: { cabbage: { unlocked: true, plants: 5 } },
      }),
      10,
      noEvents
    );
    expect(s.resources.water).toBeCloseTo(10 - 5 * GROWTH.plantWaterUse * 10);
  });

  test('dry plots stop growing caterpillars and log a warning once', () => {
    const dry = makeState({
      resources: { water: 0 },
      plots: { cabbage: { unlocked: true, plants: 5 } },
    });
    const s = advanceBy(dry, 5, noEvents);
    expect(s.plots.cabbage.caterpillars).toBe(0);
    expect(s.dry).toBe(true);
    expect(s.log.filter((l) => /dry/.test(l.text))).toHaveLength(1);

    const watered = advance(
      { ...s, resources: { ...s.resources, water: 50 } },
      1,
      noEvents
    );
    expect(watered.dry).toBe(false);
    expect(watered.plots.cabbage.caterpillars).toBeGreaterThan(0);
  });

  test('Clay Irrigation cuts water use by 30%', () => {
    const s = makeState({
      upgrades: ['clayIrrigation'],
      plots: { cabbage: { unlocked: true, plants: 10 } },
    });
    expect(resourceRates(s).water).toBeCloseTo(
      -10 * GROWTH.plantWaterUse * 0.7
    );
  });
});

describe('gnome jobs', () => {
  const village = makeState({
    upgrades: ['gnomeVillage'],
    population: 5,
    jobs: { composter: 2, waterCarrier: 1, crystalMiner: 1 },
  });

  test('gatherers produce at 0.5/s × happiness', () => {
    // 1 idle of 5 → happiness 60 - 20 × 1/5 = 56 → 0.5 + 0.75 × 0.56
    const mult = 0.5 + 0.75 * 0.56;
    expect(happiness(village)).toBe(56);
    const rates = resourceRates(village);
    expect(rates.fertilizer).toBeCloseTo(2 * 0.5 * mult);
    expect(rates.crystalis).toBeCloseTo(0.5 * mult);
  });

  test('Iron Pickaxes speed up composters by 25%', () => {
    const s = {
      ...village,
      upgrades: [...village.upgrades, 'ironPickaxes' as const],
    };
    expect(resourceRates(s).fertilizer).toBeCloseTo(
      resourceRates(village).fertilizer * 1.25
    );
  });

  test('gardeners speed up caterpillars by 5% each', () => {
    const base = makeState({
      plots: { cabbage: { unlocked: true, plants: 1 } },
    });
    const tended = {
      ...base,
      upgrades: ['gnomeVillage' as const],
      population: 2,
      jobs: { ...base.jobs, gardener: 2 },
    };
    const grow = (s: typeof base) =>
      advance({ ...s, rngSeed: 5 }, 1, noEvents).plots.cabbage.caterpillars;
    expect(grow(tended) / grow(base)).toBeCloseTo(1.1);
  });

  test('gnome upkeep is off: resources are untouched by population', () => {
    expect(GNOME_UPKEEP.enabled).toBe(false);
    const idle = makeState({
      upgrades: ['gnomeVillage'],
      population: 10,
      resources: { water: 100 },
    });
    const s = advanceBy(idle, 30, noEvents);
    expect(s.resources.water).toBe(100);
    expect(s.population).toBe(10);
  });
});

describe('storage caps (B9)', () => {
  test('production stops at the cap; Crystalis has none', () => {
    const s = makeState({
      resources: { crystalis: 1e12, fertilizer: 495 },
      upgrades: ['gnomeVillage'],
      population: 20,
      jobs: { composter: 20 },
      plots: { cabbage: { unlocked: true, kaleidoscopes: 10 } },
    });
    const after = advanceBy(s, 5, noEvents);
    expect(after.resources.fertilizer).toBe(500);
    expect(after.resources.crystalis).toBeGreaterThan(1e12 + 50);
    expect(resourceCap(s, 'crystalis')).toBe(Infinity);
  });

  test('stock above the cap is kept, but nothing more is added', () => {
    const s = makeState({
      resources: { fertilizer: 10_000 },
      upgrades: ['gnomeVillage'],
      population: 1,
      jobs: { composter: 1 },
    });
    expect(advanceBy(s, 5, noEvents).resources.fertilizer).toBe(10_000);
  });

  test('storage buildings multiply caps in small compounding steps', () => {
    const s = makeState({ buildings: { rainBarrel: 1, waterTrough: 2 } });
    expect(resourceCap(s, 'water')).toBeCloseTo(500 * 1.25 * 1.2 ** 2);
  });

  test('Crystal Lenses add 1.5% garden income each', () => {
    const s = makeState({
      buildings: { crystalVault: 5 },
      plots: { cabbage: { unlocked: true, kaleidoscopes: 10 } },
    });
    expect(gardenIncome(s)).toBeCloseTo(10 * 1.075 * pollen(10));
  });
});

test('advanceBy splits long spans and ignores non-positive time', () => {
  const s = makeState();
  expect(advance(s, 0)).toBe(s);
  expect(advanceBy(s, 2.5, noEvents).stats.timePlayed).toBeCloseTo(2.5);
});
