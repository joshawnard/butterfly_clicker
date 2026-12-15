import {
  DEVOTION,
  GARDEN,
  GARDEN_EXPANSIONS,
  PLOTS,
  TIER_CURVE,
  UPGRADES,
  devotionUpgradeId,
} from './config';
import { gameReducer } from './reducer';
import { migrate } from './save';
import {
  availableUpgrades,
  crowdingFactor,
  gardenIncome,
  gardenRoom,
  offeringCost,
  plantCost,
} from './selectors';
import { DeepPartial, GameState, makeState } from './state';

describe('watering-in', () => {
  test('planting costs water as well as fertilizer, rising per plant', () => {
    const one = makeState({ plots: { fennel: { unlocked: true } } });
    const water = plantCost(one, 'fennel').water!;
    expect(water).toBe(Math.ceil(PLOTS.fennel.plantWaterBase));
    expect(PLOTS.fennel.plantWaterBase).toBeCloseTo(
      PLOTS.fennel.plantFertilizerBase * TIER_CURVE.waterInShare,
      -1
    );
    const ten = makeState({
      plots: { fennel: { unlocked: true, plants: 10 } },
    });
    expect(plantCost(ten, 'fennel').water!).toBeGreaterThan(water * 5);
  });

  test('water savings cut the water to plant, not the fertilizer', () => {
    const base = makeState({ plots: { fennel: { unlocked: true } } });
    const irrigated = makeState({
      upgrades: ['clayIrrigation'],
      plots: { fennel: { unlocked: true } },
    });
    expect(plantCost(irrigated, 'fennel').water!).toBeLessThan(
      plantCost(base, 'fennel').water!
    );
    expect(plantCost(irrigated, 'fennel').fertilizer).toBe(
      plantCost(base, 'fennel').fertilizer
    );
  });

  test('planting without the water fails', () => {
    const s = makeState({
      resources: { fertilizer: 1e6, water: 0 },
      plots: { fennel: { unlocked: true, seeds: 1 } },
    });
    expect(
      gameReducer(s, { type: 'PLANT', plot: 'fennel' }).plots.fennel.plants
    ).toBe(0);
  });
});

describe('Flower Garden room', () => {
  const garden = (groups: number, patch: DeepPartial<GameState> = {}) =>
    makeState({
      plots: { cabbage: { unlocked: true, kaleidoscopes: groups } },
      ...patch,
    });

  test('groups past the room earn half', () => {
    expect(gardenRoom(garden(0))).toBe(GARDEN.baseRoom);
    expect(crowdingFactor(garden(25))).toBe(1);
    expect(crowdingFactor(garden(50))).toBeCloseTo((25 + 25 * 0.5) / 50);
    // The 26th group only adds half what the 25th did.
    const at = (n: number) => gardenIncome(garden(n));
    expect(at(26) - at(25)).toBeLessThan(at(25) - at(24));
  });

  test('each expansion doubles the room, in order', () => {
    const owned = GARDEN_EXPANSIONS.slice(0, 3).map((e) => e.id);
    expect(gardenRoom(garden(0, { upgrades: owned }))).toBe(25 + 25 + 50 + 100);
    expect(UPGRADES.hedgerow.requires.upgrades).toEqual(['meadowCorner']);
    const early = makeState({
      plots: { cabbage: { unlocked: true }, clover: { unlocked: true } },
    });
    expect(availableUpgrades(early)).toContain('meadowCorner');
    expect(availableUpgrades(early)).not.toContain('hedgerow');
  });
});

describe('devotion', () => {
  const devoted = (patch: DeepPartial<GameState> = {}) =>
    makeState({
      upgrades: ['shrine'],
      devotion: { deity: 'fungi' },
      resources: { mushrooms: 1e6, crystalis: 1e15 },
      ...patch,
    });

  test('offerings cost your deity resource, ×1.6 each time', () => {
    const s = devoted();
    expect(offeringCost(s)).toEqual({ mushrooms: 200 });
    const once = gameReducer(s, { type: 'MAKE_OFFERING' });
    expect(once.devotion.level).toBe(1);
    expect(once.resources.mushrooms).toBe(1e6 - 200);
    expect(offeringCost(once)).toEqual({ mushrooms: 320 });
    const line = once.log.find((e) => e.text.startsWith('🙏'))!.text;
    expect(line).toMatch(/Sporrick accepts 200 Mushrooms/);
    expect(line).toMatch(/Devotion 1\/10/);
  });

  test('levels 3, 6 and 10 unlock the silly upgrades, and 10 is the top', () => {
    let s = devoted();
    for (let i = 0; i < DEVOTION.maxLevel; i++) {
      s = gameReducer(s, { type: 'MAKE_OFFERING' });
    }
    expect(s.devotion.level).toBe(10);
    expect(offeringCost(s)).toBeNull();
    expect(gameReducer(s, { type: 'MAKE_OFFERING' }).devotion.level).toBe(10);
    for (const at of [3, 6, 10] as const) {
      expect(availableUpgrades(s)).toContain(devotionUpgradeId('fungi', at));
    }
    expect(availableUpgrades(devoted())).not.toContain(
      devotionUpgradeId('fungi', 3)
    );
    expect(UPGRADES[devotionUpgradeId('fungi', 3)].label).toBe(
      'Mushroom Hat Parade'
    );
  });

  test("you can't offer without the resource or a deity", () => {
    const poor = devoted({ resources: { mushrooms: 10 } });
    expect(gameReducer(poor, { type: 'MAKE_OFFERING' }).devotion.level).toBe(0);
    const none = makeState({ resources: { mushrooms: 1e6 } });
    expect(gameReducer(none, { type: 'MAKE_OFFERING' })).toBe(none);
  });

  test('renouncing loses devotion and its upgrades', () => {
    const id = devotionUpgradeId('fungi', 3);
    const s = devoted({
      devotion: { deity: 'fungi', level: 5 },
      upgrades: ['shrine', id],
    });
    const after = gameReducer(s, { type: 'RENOUNCE_DEITY' });
    expect(after.devotion.level).toBe(0);
    expect(after.upgrades).not.toContain(id);
  });

  test('saves keep a sane level, and none without a deity', () => {
    const level = (devotion: unknown) =>
      migrate({ version: 4, devotion }, 1).devotion.level;
    expect(level({ deity: 'sun', level: 4 })).toBe(4);
    expect(level({ deity: 'sun', level: 99 })).toBe(10);
    expect(level({ deity: null, level: 4 })).toBe(0);
  });
});
