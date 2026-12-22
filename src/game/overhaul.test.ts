import {
  DEVOTION,
  GARDEN,
  GARDEN_EXPANSIONS,
  PLOTS,
  TIER_CURVE,
  UPGRADES,
  devotionUpgradeId,
  offeringNectarAt,
} from './config';
import { gameReducer } from './reducer';
import { migrate } from './save';
import {
  availableUpgrades,
  crowdingFactor,
  gardenIncome,
  gardenExpansion,
  gardenRoom,
  nextExpansion,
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
    expect(plantCost(ten, 'fennel').water!).toBeGreaterThan(water * 3);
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

  test('each expansion doubles the room and is always on offer', () => {
    // Nothing unlocked at all: the first expansion is still there.
    const fresh = makeState({ resources: { crystalis: 1e6 } });
    expect(nextExpansion(fresh).label).toBe('Meadow Corner');
    let s = fresh;
    for (let i = 0; i < 3; i++) s = gameReducer(s, { type: 'EXPAND_GARDEN' });
    expect(s.gardenExpansions).toBe(3);
    expect(gardenRoom(s)).toBe(GARDEN.baseRoom * 8);
    expect(s.log.some((e) => /Hedgerow is planted/.test(e.text))).toBe(true);
    // Too poor for the next: nothing happens.
    const poor = makeState({
      gardenExpansions: 3,
      resources: { crystalis: 0 },
    });
    expect(gameReducer(poor, { type: 'EXPAND_GARDEN' }).gardenExpansions).toBe(
      3
    );
  });

  test('prices rise each time, and carry on past the named ones', () => {
    const prices = Array.from(
      { length: GARDEN_EXPANSIONS.length + 2 },
      (_, n) => gardenExpansion(n).cost.crystalis!
    );
    prices.slice(1).forEach((p, i) => expect(p).toBeGreaterThan(prices[i]));
    expect(gardenExpansion(GARDEN_EXPANSIONS.length).label).toBe(
      'Wild Valley II'
    );
  });

  test('the last expansion costs more than the last species', () => {
    const wild = GARDEN_EXPANSIONS.findIndex((e) => e.label === 'Wild Valley');
    expect(gardenExpansion(wild).cost.crystalis).toBeGreaterThan(
      PLOTS.nickerbean.unlockCost
    );
  });

  test('saves keep the expansions, within reason', () => {
    const n = (v: unknown) =>
      migrate({ version: 4, gardenExpansions: v }, 1).gardenExpansions;
    expect(n(4)).toBe(4);
    expect(n(-2)).toBe(0);
    expect(n('lots')).toBe(0);
  });
});

describe('devotion', () => {
  const devoted = (patch: DeepPartial<GameState> = {}) =>
    makeState({
      upgrades: ['shrine'],
      devotion: { deity: 'fungi', complete: true },
      resources: { mushrooms: 1e6, crystalis: 1e30 },
      ...patch,
    });

  test('offerings wait for the wonder', () => {
    const building = devoted({ devotion: { deity: 'fungi', complete: false } });
    expect(offeringCost(building)).toBeNull();
    expect(
      gameReducer(building, { type: 'MAKE_OFFERING' }).devotion.level
    ).toBe(0);
  });

  test('offerings cost Nectar and a little of the deity resource', () => {
    const s = devoted();
    expect(offeringCost(s)).toEqual({
      crystalis: offeringNectarAt(0),
      mushrooms: 1_000,
    });
    const once = gameReducer(s, { type: 'MAKE_OFFERING' });
    expect(once.devotion.level).toBe(1);
    expect(offeringCost(once)!.crystalis).toBe(offeringNectarAt(1));
    // The deity resource climbs slowly: ×1.04 a level, so ~7× by level 50.
    const fifty = devoted({
      devotion: { deity: 'fungi', complete: true, level: 50 },
    });
    expect(offeringCost(fifty)!.mushrooms).toBeGreaterThan(6_000);
    expect(offeringCost(fifty)!.mushrooms).toBeLessThan(8_000);
    const line = once.log.find((e) => e.text.startsWith('🙏'))!.text;
    expect(line).toMatch(/Sporrick accepts/);
    expect(line).toMatch(/Devotion 1\/100/);
    // Aurelia takes only Nectar, twice as much.
    const sun = devoted({ devotion: { deity: 'sun', complete: true } });
    expect(offeringCost(sun)!.crystalis).toBeCloseTo(
      offeringNectarAt(0) * 2,
      -8
    );
  });

  test('every 10 levels unlocks a deity upgrade, up to 100', () => {
    let s = devoted({ resources: { mushrooms: 1e9, crystalis: 1e40 } });
    for (let i = 0; i < 25; i++) s = gameReducer(s, { type: 'MAKE_OFFERING' });
    expect(s.devotion.level).toBe(25);
    // Granted on the spot, never sold in the store.
    expect(s.upgrades).toContain(devotionUpgradeId('fungi', 10));
    expect(s.upgrades).toContain(devotionUpgradeId('fungi', 20));
    expect(s.upgrades).not.toContain(devotionUpgradeId('fungi', 30));
    expect(availableUpgrades(s).some((id) => id.startsWith('devotion.'))).toBe(
      false
    );
    expect(s.log.some((e) => /grants Mushroom Hat Parade/.test(e.text))).toBe(
      true
    );
    expect(UPGRADES[devotionUpgradeId('fungi', 10)].label).toBe(
      'Mushroom Hat Parade'
    );
    const top = devoted({
      devotion: { deity: 'fungi', complete: true, level: 100 },
    });
    expect(offeringCost(top)).toBeNull();
    expect(gameReducer(top, { type: 'MAKE_OFFERING' }).devotion.level).toBe(
      100
    );
  });

  test('the level 100 upgrades double garden income', () => {
    for (const deity of ['sun', 'water', 'earth', 'fungi'] as const) {
      expect(UPGRADES[devotionUpgradeId(deity, 100)].effects).toContainEqual({
        target: 'gardenIncome',
        op: 'mult',
        value: 1,
      });
    }
    expect(DEVOTION.maxLevel).toBe(100);
  });

  test("you can't offer without the resource or a deity", () => {
    const poor = devoted({ resources: { mushrooms: 10 } });
    expect(gameReducer(poor, { type: 'MAKE_OFFERING' }).devotion.level).toBe(0);
    const none = makeState({ resources: { mushrooms: 1e6 } });
    expect(gameReducer(none, { type: 'MAKE_OFFERING' })).toBe(none);
  });

  test('renouncing loses devotion and its upgrades', () => {
    const id = devotionUpgradeId('fungi', 10);
    const s = devoted({
      devotion: { deity: 'fungi', complete: true, level: 15 },
      upgrades: ['shrine', id],
    });
    const after = gameReducer(s, { type: 'RENOUNCE_DEITY' });
    expect(after.devotion.level).toBe(0);
    expect(after.upgrades).not.toContain(id);
  });

  test('saves grant the upgrades a level has earned, and no others', () => {
    const s = migrate(
      {
        version: 4,
        devotion: { deity: 'sun', complete: true, level: 23 },
        upgrades: ['devotion.sun.50', 'devotion.water.10'],
      },
      1
    );
    expect(
      s.upgrades.filter((id) => id.startsWith('devotion.')).sort()
    ).toEqual(['devotion.sun.10', 'devotion.sun.20']);
  });

  test('saves keep a sane level, and none without a deity', () => {
    const level = (devotion: unknown) =>
      migrate({ version: 4, devotion }, 1).devotion.level;
    expect(level({ deity: 'sun', level: 4 })).toBe(4);
    expect(level({ deity: 'sun', level: 999 })).toBe(100);
    expect(level({ deity: null, level: 4 })).toBe(0);
  });
});

describe('dev tools Skip', () => {
  test('skipping is time away: no pests, and a summary of what changed', () => {
    const s = makeState({
      upgrades: ['gnomeVillage'],
      resources: { water: 500 },
      stats: { timePlayed: 3_600 },
      plots: Object.fromEntries(
        ['cabbage', 'clover', 'thistle', 'nettle'].map((id) => [
          id,
          { unlocked: true, plants: 10, kaleidoscopes: 2 },
        ])
      ),
    });
    const after = gameReducer(s, { type: 'SKIP', seconds: 3_600 });
    for (const id of ['cabbage', 'clover', 'thistle', 'nettle'] as const) {
      expect(after.plots[id].plants).toBe(10);
    }
    expect(after.log.some((e) => /Aphids|Wasps/.test(e.text))).toBe(false);
    expect(after.offlineSummary?.seconds).toBe(3_600);
    expect(after.offlineSummary?.gained.crystalis).toBeGreaterThan(0);
  });
});
