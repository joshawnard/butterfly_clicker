import { BUFFS, CHRYSALIS, PLOT_IDS } from './config';
import {
  CHRYSALISES,
  chrysalisSprites,
  chrysalisesShown,
} from './chrysalisSprites';
import { applyEvent } from './events';
import { gameReducer } from './reducer';
import { applyOfflineProgress } from './save';
import {
  butterflyRate,
  emergeRate,
  gardenIncome,
  readyChrysalises,
} from './selectors';
import { makeState } from './state';
import { advanceBy } from './tick';

const quiet = { events: false };

describe('the chrysalis stage', () => {
  test('caterpillars become chrysalises, which then open into butterflies', () => {
    const s = makeState({
      resources: { water: 500 },
      plots: { cabbage: { unlocked: true, plants: 1, caterpillars: 10 } },
    });
    const soon = advanceBy(s, 1, quiet);
    expect(soon.plots.cabbage.chrysalises).toBeGreaterThan(0);
    const later = advanceBy(s, 120, quiet);
    expect(later.plots.cabbage.butterflies).toBeGreaterThan(1);
    expect(later.stats.butterfliesHatched).toBeCloseTo(
      later.plots.cabbage.butterflies
    );
  });

  test('rarer species hang longer, and the rate is what they open at', () => {
    expect(emergeRate(makeState(), 'nickerbean')).toBeLessThan(
      emergeRate(makeState(), 'cabbage')
    );
    const s = makeState({
      plots: { cabbage: { unlocked: true, chrysalises: 20 } },
    });
    expect(butterflyRate(s, 'cabbage')).toBeCloseTo(20 * 0.05);
  });

  test('wasps leave chrysalises alone', () => {
    const s = makeState({
      upgrades: ['gnomeVillage'],
      plots: {
        cabbage: {
          unlocked: true,
          plants: 4,
          caterpillars: 30,
          chrysalises: 30,
          butterflies: 30,
        },
      },
    });
    // A raid with no Guardians: caterpillars and butterflies suffer...
    applyEvent(s, 'waspRaid');
    expect(s.plots.cabbage.caterpillars).toBeLessThan(30);
    expect(s.plots.cabbage.butterflies).toBeLessThan(30);
    // ...but chrysalises are safe.
    expect(s.plots.cabbage.chrysalises).toBe(30);
  });
});

describe('ready chrysalises', () => {
  const ready = (readyIn = 0) =>
    makeState({
      plots: {
        cabbage: {
          unlocked: true,
          chrysalises: 50,
          readyIn,
          kaleidoscopes: 10,
        },
      },
    });

  test('one is ready every 45s while a plot has chrysalises', () => {
    const s = ready(CHRYSALIS.readySec);
    expect(advanceBy(s, 30, quiet).plots.cabbage.readyIn).toBeGreaterThan(0);
    const waiting = (sec: number) =>
      readyChrysalises(
        advanceBy(s, sec, { ...quiet, holdChrysalises: true }).plots.cabbage
      );
    expect(waiting(30)).toBe(0);
    expect(waiting(46)).toBe(1);
    expect(waiting(92)).toBe(2);
    // The tree has room for three from each plot.
    expect(waiting(500)).toBe(CHRYSALIS.maxReady);
    // No chrysalises, no timer.
    const empty = makeState({ plots: { cabbage: { unlocked: true } } });
    expect(advanceBy(empty, 60, quiet).plots.cabbage.readyIn).toBe(
      CHRYSALIS.readySec
    );
  });

  test('clicking brings bonus butterflies and Nectar, and uses nothing up', () => {
    const s = ready();
    const after = gameReducer(s, { type: 'OPEN_CHRYSALIS', plot: 'cabbage' });
    expect(after.plots.cabbage.chrysalises).toBe(50);
    expect(after.plots.cabbage.caterpillars).toBe(s.plots.cabbage.caterpillars);
    expect(after.plots.cabbage.butterflies).toBeCloseTo(10);
    expect(after.resources.crystalis).toBeCloseTo(
      s.resources.crystalis + CHRYSALIS.clickBonusSec * gardenIncome(s)
    );
    expect(after.plots.cabbage.readyIn).toBe(CHRYSALIS.readySec);
    expect(after.stats.chrysalisesOpened).toBe(1);
  });

  test('opening one of several leaves the others and the timer alone', () => {
    const s = makeState({
      plots: {
        cabbage: { unlocked: true, chrysalises: 50, ready: 2, readyIn: 20 },
      },
    });
    const { cabbage } = gameReducer(s, {
      type: 'OPEN_CHRYSALIS',
      plot: 'cabbage',
    }).plots;
    expect(readyChrysalises(cabbage)).toBe(1);
    expect(cabbage.readyIn).toBe(20);
  });

  test("a chrysalis that isn't ready can't be clicked", () => {
    const s = ready(10);
    const after = gameReducer(s, { type: 'OPEN_CHRYSALIS', plot: 'cabbage' });
    expect(after.plots.cabbage).toEqual(s.plots.cabbage);
  });
});

describe('overwintering', () => {
  const growing = makeState({
    resources: { water: 500 },
    lastSaved: 0,
    plots: {
      cabbage: {
        unlocked: true,
        plants: 2,
        caterpillars: 10,
        kaleidoscopes: 2,
      },
    },
  });

  test('away a while, chrysalises wait and open together on return', () => {
    const back = applyOfflineProgress(growing, CHRYSALIS.overwinterSec * 1000);
    expect(back.plots.cabbage.chrysalises).toBe(0);
    expect(back.offlineSummary?.overwintered).toBeGreaterThan(1);
    expect(back.buffs).toContainEqual({
      id: 'massEmergence',
      remaining: BUFFS.massEmergence.durationSec,
    });
  });

  test('a short absence is just ordinary progress', () => {
    const back = applyOfflineProgress(growing, 120 * 1000);
    expect(back.plots.cabbage.chrysalises).toBeGreaterThan(0);
    expect(back.buffs).toEqual([]);
  });
});

describe('chrysalis sprites', () => {
  test('every species has one, as it hangs and ready to open', () => {
    expect(Object.keys(CHRYSALISES).sort()).toEqual([...PLOT_IDS].sort());
    for (const plot of PLOT_IDS) {
      const [hanging, ready] = chrysalisSprites(plot);
      for (const def of [hanging, ready]) {
        for (const row of def.rows) {
          expect(row).toHaveLength(def.rows[0].length);
          for (const ch of row) {
            if (ch !== '.') expect(def.palette[ch]).toBeDefined();
          }
        }
      }
      expect(ready.rows).not.toEqual(hanging.rows);
    }
  });

  test('no two species look the same', () => {
    const looks = PLOT_IDS.map((plot) => {
      const def = chrysalisSprites(plot)[0];
      return def.rows
        .map((r) => [...r].map((c) => def.palette[c] ?? '.').join())
        .join('|');
    });
    expect(new Set(looks).size).toBe(PLOT_IDS.length);
  });

  test('a few are drawn: about one per ten, up to six', () => {
    expect(chrysalisesShown(0.5)).toBe(0);
    expect(chrysalisesShown(1)).toBe(1);
    expect(chrysalisesShown(25)).toBe(3);
    expect(chrysalisesShown(500)).toBe(6);
  });
});
