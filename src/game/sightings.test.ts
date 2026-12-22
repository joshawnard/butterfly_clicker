import { SIGHTING } from './config';
import { gameReducer } from './reducer';
import { Rng } from './rng';
import { clickPower, gardenIncome, sightingDelayRange } from './selectors';
import {
  clickSighting,
  luckyFindAmount,
  pickOutcome,
  updateSighting,
} from './sightings';
import { GameState, makeState } from './state';
import { advanceBy } from './tick';

const garden = (patch: Parameters<typeof makeState>[0] = {}) =>
  makeState({
    plots: { cabbage: { unlocked: true, kaleidoscopes: 10 } },
    ...patch,
  });

const withSighting = (state: GameState): GameState => ({
  ...state,
  sighting: { timer: 300, active: { remaining: 10, x: 0.5, y: 0.5 } },
});

describe('spawning', () => {
  test('no sightings before the first plot', () => {
    const s = advanceBy(makeState(), SIGHTING.maxDelaySec + 5);
    expect(s.sighting.active).toBeNull();
  });

  test('one appears once the timer runs out, then flies away', () => {
    let s = advanceBy(garden(), SIGHTING.maxDelaySec + 1);
    expect(s.sighting.active).not.toBeNull();
    const [min, max] = sightingDelayRange(s);
    expect(s.sighting.timer).toBeGreaterThanOrEqual(min);
    expect(s.sighting.timer).toBeLessThanOrEqual(max);
    s = advanceBy(s, SIGHTING.durationSec + 1);
    expect(s.sighting.active).toBeNull();
  });

  test('they turn up all over the screen, but never off it', () => {
    const at = Array.from({ length: 200 }, (_, seed) => {
      const s: GameState = {
        ...garden(),
        sighting: { timer: 0.5, active: null },
      };
      updateSighting(s, 1, new Rng(seed * 7919));
      return s.sighting.active!;
    });
    for (const axis of ['x', 'y'] as const) {
      const v = at.map((a) => a[axis]);
      expect(Math.min(...v)).toBeGreaterThanOrEqual(SIGHTING.area[axis][0]);
      expect(Math.max(...v)).toBeLessThanOrEqual(SIGHTING.area[axis][1]);
      expect(Math.max(...v) - Math.min(...v)).toBeGreaterThan(0.6);
    }
  });

  test('never while offline', () => {
    const s = advanceBy(garden(), 3600, { events: false });
    expect(s.sighting.active).toBeNull();
    expect(s.stats.sightingsClicked).toBe(0);
  });

  test('Keen Eyes and Long Wings change timing', () => {
    const keen = garden({ upgrades: ['keenEyes', 'longWings'] });
    expect(sightingDelayRange(keen)[1]).toBeCloseTo(SIGHTING.maxDelaySec * 0.8);
    const s: GameState = { ...keen, sighting: { timer: 0.5, active: null } };
    updateSighting(s, 1, new Rng(1));
    expect(s.sighting.active?.remaining).toBe(SIGHTING.durationSec * 2);
  });
});

describe('clicking', () => {
  test('picks outcomes by weight', () => {
    expect(pickOutcome(0)).toBe('luckyFind');
    expect(pickOutcome(0.6)).toBe('massEmergence');
    expect(pickOutcome(0.99)).toBe('kaleidoscopeBurst');
  });

  test('does nothing without a sighting', () => {
    const s = garden();
    expect(clickSighting(s)).toBe(s);
  });

  test('is deterministic, counts the click and removes the sighting', () => {
    const s = withSighting(garden({ resources: { crystalis: 1e6 } }));
    const a = gameReducer(s, { type: 'CLICK_SIGHTING' });
    const b = gameReducer(s, { type: 'CLICK_SIGHTING' });
    expect(a).toEqual(b);
    expect(a.sighting.active).toBeNull();
    expect(a.stats.sightingsClicked).toBe(1);
    expect(a.achievements).toContain('sightings.1');
    expect(a.log.some((l) => /Rare sighting/.test(l.text))).toBe(true);
  });

  test('Lucky Find gives 15% of the bank, at most 15 minutes of income', () => {
    const poor = garden({ resources: { crystalis: 1000 } });
    expect(luckyFindAmount(poor)).toBeCloseTo(
      Math.max(150, clickPower(poor) * 30)
    );
    const rich = garden({ resources: { crystalis: 1e9 } });
    expect(luckyFindAmount(rich)).toBeCloseTo(gardenIncome(rich) * 900);
  });

  test('buffs multiply income or clicks, then wear off', () => {
    const s = garden();
    const income = gardenIncome(s);
    const click = clickPower(s);
    const mass = {
      ...s,
      buffs: [{ id: 'massEmergence' as const, remaining: 77 }],
    };
    expect(gardenIncome(mass)).toBeCloseTo(income * 7);
    const burst = {
      ...s,
      buffs: [{ id: 'kaleidoscopeBurst' as const, remaining: 13 }],
    };
    expect(clickPower(burst)).toBeCloseTo(click * 777);
    expect(advanceBy(mass, 78, { events: false }).buffs).toEqual([]);
  });

  test('each outcome can happen', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 40; seed++) {
      const s = withSighting(garden({ rngSeed: seed }));
      const after = clickSighting(s);
      seen.add(after.buffs[0]?.id ?? 'luckyFind');
    }
    expect([...seen].sort()).toEqual([
      'kaleidoscopeBurst',
      'luckyFind',
      'massEmergence',
    ]);
  });
});
