import v0Save from './__fixtures__/v0Save.json';
import {
  SAVE_KEY,
  applyOfflineProgress,
  deserialize,
  exportSave,
  importSave,
  loadGame,
  migrate,
  saveGame,
  serialize,
} from './save';
import { createInitialState, makeState } from './state';

const memoryStorage = (entries: Record<string, string> = {}) => {
  const data = { ...entries };
  return {
    data,
    getItem: (k: string) => data[k] ?? null,
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
    removeItem: (k: string) => {
      delete data[k];
    },
  };
};

describe('migrate from v0 (pre-engine saves)', () => {
  test('the real browser save keeps resources, huts and upgrades', () => {
    const s = migrate(v0Save, 1);
    expect(s.version).toBe(1);
    expect(s.resources).toMatchObject({
      crystalis: 6318,
      fertilizer: 10000,
      water: 10000,
    });
    expect(s.buildings.gnomeHut).toBe(11);
    expect(s.upgrades).toEqual(['gnomeVillage', 'ironPickaxes']);
    expect(s.population).toBe(0);
  });

  test('plots, seeds, plants, gnomes and garden carry over', () => {
    const s = migrate(
      {
        ...v0Save,
        plots: {
          ...v0Save.plots,
          cabbage: { ...v0Save.plots.cabbage, plants: 4 },
        },
        unlocks: { ...v0Save.unlocks, cabbage: true },
        inventory: { ...v0Save.inventory, cabbage: { seeds: 2 } },
        kaleidoscopes: { ...v0Save.kaleidoscopes, cabbage: 3 },
        gnomeData: {
          ...v0Save.gnomeData,
          totalHired: 5,
          workingFertilizer: 2,
          workingWater: 1,
        },
      },
      1
    );
    expect(s.plots.cabbage).toEqual({
      unlocked: true,
      seeds: 2,
      plants: 4,
      caterpillars: 0,
      butterflies: 0,
      kaleidoscopes: 3,
    });
    expect(s.population).toBe(5);
    expect(s.jobs).toMatchObject({ composter: 2, waterCarrier: 1 });
  });

  test('B8: saved zeros stay zero instead of falling back to defaults', () => {
    expect(migrate({ ...v0Save, water: 0 }, 1).resources.water).toBe(0);
  });

  test('the oldest per-key format loads through loadGame', () => {
    const storage = memoryStorage({
      currency: '42',
      fertilizer: '7',
      water: '3',
    });
    const s = loadGame(storage, 1000);
    expect(s.resources).toMatchObject({
      crystalis: 42,
      fertilizer: 7,
      water: 3,
    });
  });

  test('new resources and buildings start at 0', () => {
    const s = migrate(v0Save, 1);
    expect(s.resources.prisms).toBe(0);
    expect(s.buildings.gemWorkshop).toBe(0);
  });
});

describe('sanitize', () => {
  test('drops unknown ids and bad numbers', () => {
    const s = migrate(
      {
        version: 1,
        resources: { crystalis: -5, water: Number.NaN, bogus: 9 },
        upgrades: ['gnomeVillage', 'notAThing', 'gnomeVillage'],
        achievements: ['clicker', 'nope'],
        population: 2,
        jobs: { composter: 9 },
      },
      1
    );
    expect(s.resources.crystalis).toBe(0);
    expect(s.resources.water).toBe(0);
    expect('bogus' in s.resources).toBe(false);
    expect(s.upgrades).toEqual(['gnomeVillage']);
    expect(s.achievements).toEqual(['clicker']);
    expect(s.jobs.composter).toBe(2);
  });

  test('settings: missing or invalid values fall back to defaults', () => {
    expect(migrate({ version: 1 }, 1).settings).toEqual({
      numberFormat: 'short',
      textSize: 'compact',
    });
    expect(
      migrate(
        { version: 1, settings: { numberFormat: 'weird', textSize: 'huge' } },
        1
      ).settings
    ).toEqual({ numberFormat: 'short', textSize: 'compact' });
    expect(
      migrate(
        { version: 1, settings: { numberFormat: 'full', textSize: 'xlarge' } },
        1
      ).settings
    ).toEqual({ numberFormat: 'full', textSize: 'xlarge' });
  });

  test('non-objects give a fresh game', () => {
    expect(migrate(null, 1)).toEqual(createInitialState(1));
    expect(migrate([1, 2], 1).resources.crystalis).toBe(0);
  });
});

describe('round trips', () => {
  const played = makeState({
    resources: { crystalis: 123, prisms: 4 },
    plots: { cabbage: { unlocked: true, plants: 2, butterflies: 7.5 } },
    upgrades: ['gnomeVillage'],
    population: 1,
    jobs: { composter: 1 },
    achievements: ['firstSprout'],
  });

  test('serialize → deserialize keeps state (B1: butterflies persist)', () => {
    const back = deserialize(serialize(played, 5000), 1);
    expect(back).toEqual({ ...played, lastSaved: 5000 });
  });

  test('export → import keeps state', () => {
    expect(importSave(exportSave(played, 5000), 1)).toEqual({
      ...played,
      lastSaved: 5000,
    });
  });

  test('import rejects garbage', () => {
    expect(() => importSave('not base64 at all!', 1)).toThrow();
    expect(() => importSave(btoa('[1,2]'), 1)).toThrow();
  });

  test('saveGame writes the save and clears legacy keys', () => {
    const storage = memoryStorage({ currency: '5' });
    saveGame(played, storage, 9000);
    expect(storage.data.currency).toBeUndefined();
    expect(JSON.parse(storage.data[SAVE_KEY]).lastSaved).toBe(9000);
  });

  test('a corrupt save starts a fresh game', () => {
    const storage = memoryStorage({ [SAVE_KEY]: '{oops' });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(loadGame(storage, 1).resources.crystalis).toBe(0);
  });

  test('no save at all starts a fresh game', () => {
    expect(loadGame(memoryStorage(), 1).resources).toEqual(
      createInitialState(1).resources
    );
  });
});

describe('offline progress', () => {
  // 1 cabbage group × 2/s × 1.02 (one achievement) = 2.04/s
  const earning = makeState({
    plots: { cabbage: { unlocked: true, kaleidoscopes: 1 } },
    achievements: ['firstRelease'],
    lastSaved: 0,
  });

  test('catches up the time away and reports it', () => {
    const s = applyOfflineProgress(earning, 120_000);
    expect(s.resources.crystalis).toBeCloseTo(244.8);
    expect(s.offlineSummary?.seconds).toBe(120);
    expect(s.offlineSummary?.gained.crystalis).toBeCloseTo(244.8);
  });

  test('matches playing the same time in one-second ticks', () => {
    const planted = makeState({
      resources: { water: 400 },
      plots: { cabbage: { unlocked: true, plants: 3, kaleidoscopes: 2 } },
      lastSaved: 0,
    });
    let online = planted;
    for (let i = 0; i < 300; i++) {
      online = applyOfflineProgress({ ...online, lastSaved: 0 }, 1000);
    }
    const offline = applyOfflineProgress(planted, 300_000);
    expect(offline.plots.cabbage.butterflies).toBeCloseTo(
      online.plots.cabbage.butterflies,
      0
    );
    expect(offline.resources.crystalis).toBeCloseTo(online.resources.crystalis);
  });

  test('is capped at 8 hours', () => {
    const s = applyOfflineProgress(earning, 24 * 3600 * 1000);
    expect(s.offlineSummary?.seconds).toBe(8 * 3600);
  });

  test('short gaps catch up silently; no save time means nothing to do', () => {
    expect(applyOfflineProgress(earning, 30_000).offlineSummary).toBeNull();
    const fresh = makeState();
    expect(applyOfflineProgress(fresh, 1e9)).toBe(fresh);
  });

  test('loadGame applies offline progress', () => {
    const storage = memoryStorage({ [SAVE_KEY]: serialize(earning, 0) });
    expect(loadGame(storage, 60_000).resources.crystalis).toBeCloseTo(122.4);
  });

  test('random events are skipped while away', () => {
    const s = applyOfflineProgress(
      { ...earning, stats: { ...earning.stats, timePlayed: 10_000 } },
      3600 * 1000
    );
    expect(s.stats.eventsSeen).toBe(0);
  });
});
