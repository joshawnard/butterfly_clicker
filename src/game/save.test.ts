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
import { POLLINATOR_BONUS } from './config';
import { SPECIES } from './species';
import { SAVE_VERSION, createInitialState, makeState } from './state';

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
    expect(s.version).toBe(SAVE_VERSION);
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
      chrysalises: 0,
      readyIn: 45,
      ready: 0,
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

describe('migrate from v1 (four plots)', () => {
  const v1 = {
    version: 1,
    resources: { crystalis: 5000, fertilizer: 200, water: 300 },
    plots: {
      cabbage: { unlocked: true, plants: 5, kaleidoscopes: 4 },
      fennel: { unlocked: true, plants: 3, kaleidoscopes: 2 },
      milkweed: { unlocked: true, plants: 1, butterflies: 12 },
      cottonwood: { unlocked: true, seeds: 2 },
    },
    buildings: { crystalVault: 3, gnomeHut: 2 },
    upgrades: ['gnomeVillage', 'gemLinedVault'],
    achievements: ['firstSprout', 'clicker'],
  };

  test('plots keep their host plant; cottonwood becomes black cherry', () => {
    const s = migrate(v1, 1);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.plots.cabbage).toMatchObject({ plants: 5, kaleidoscopes: 4 });
    expect(s.plots.fennel).toMatchObject({ plants: 3, kaleidoscopes: 2 });
    expect(s.plots.milkweed).toMatchObject({ plants: 1, butterflies: 12 });
    expect(s.plots.blackCherry).toMatchObject({ unlocked: true, seeds: 2 });
    expect('cottonwood' in s.plots).toBe(false);
  });

  test('cabbage plots carry on as buckeyes on wild petunia', () => {
    const s = migrate({ ...v1, upgrades: ['cabbage.hostPatch'] }, 1);
    expect(s.plots.cabbage).toMatchObject({ plants: 5, kaleidoscopes: 4 });
    expect(s.upgrades).toContain('cabbage.hostPatch');
    expect(SPECIES.find((d) => d.id === 'cabbage')).toMatchObject({
      hostPlant: 'Wild petunia',
      butterfly: 'Common Buckeye',
    });
  });

  test('fennel plots carry on as golden alexanders', () => {
    const s = migrate({ ...v1, upgrades: ['fennel.hostPatch'] }, 1);
    expect(s.plots.fennel).toMatchObject({ plants: 3, kaleidoscopes: 2 });
    expect(s.upgrades).toContain('fennel.hostPatch');
    expect(SPECIES.find((d) => d.id === 'fennel')?.hostPlant).toBe(
      'Golden alexanders'
    );
  });

  test('new species in between start locked', () => {
    const s = migrate(v1, 1);
    expect(s.plots.clover.unlocked).toBe(false);
    expect(s.plots.violet.unlocked).toBe(false);
  });

  test('vaults become Lenses and purchases are kept', () => {
    const s = migrate(v1, 1);
    expect(s.buildings.crystalVault).toBe(3);
    expect(s.upgrades).toEqual(['gnomeVillage', 'gemLinedVault']);
    expect(s.achievements).toEqual(['firstSprout', 'clicker']);
    expect(s.resources.crystalis).toBe(5000);
  });

  test('a v0 save with cottonwood migrates all the way', () => {
    const s = migrate(
      {
        ...v0Save,
        unlocks: { ...v0Save.unlocks, cottonwood: true },
        kaleidoscopes: { ...v0Save.kaleidoscopes, cottonwood: 2 },
      },
      1
    );
    expect(s.plots.blackCherry).toMatchObject({
      unlocked: true,
      kaleidoscopes: 2,
    });
  });

  test('sightings and buffs load with defaults or are cleaned', () => {
    const s = migrate(
      {
        ...v1,
        version: 2,
        buffs: [
          { id: 'massEmergence', remaining: 30 },
          { id: 'bogus', remaining: 5 },
        ],
      },
      1
    );
    expect(s.buffs).toEqual([{ id: 'massEmergence', remaining: 30 }]);
    expect(s.sighting.active).toBeNull();
    expect(s.stats.sightingsClicked).toBe(0);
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
    // v1 saves pass through v2 → v3, which turns some gnomes into Foragers.
    expect(s.jobs.composter + s.jobs.forager).toBe(2);
    expect(s.jobs.forager).toBeGreaterThan(0);
  });

  test('settings: missing or invalid values fall back to defaults', () => {
    expect(migrate({ version: 1 }, 1).settings).toEqual({
      numberFormat: 'short',
      textSize: 'compact',
      collapsedBands: [],
      theme: 'auto',
      font: 'plain',
      gardenLook: 'meadow',
    });
    expect(
      migrate(
        { version: 1, settings: { numberFormat: 'weird', textSize: 'huge' } },
        1
      ).settings
    ).toEqual({
      numberFormat: 'short',
      textSize: 'compact',
      collapsedBands: [],
      theme: 'auto',
      font: 'plain',
      gardenLook: 'meadow',
    });
    expect(
      migrate(
        { version: 1, settings: { numberFormat: 'full', textSize: 'xlarge' } },
        1
      ).settings
    ).toEqual({
      numberFormat: 'full',
      textSize: 'xlarge',
      collapsedBands: [],
      theme: 'auto',
      font: 'plain',
      gardenLook: 'meadow',
    });
  });

  test('the garden look keeps a known choice, and starts as the meadow', () => {
    const look = (value: unknown) =>
      migrate({ version: 4, settings: { gardenLook: value } }, 1).settings
        .gardenLook;
    expect(look('cards')).toBe('cards');
    expect(look('jungle')).toBe('meadow');
    expect(look(undefined)).toBe('meadow');
  });

  test('the font keeps a known choice, and anything else is the default', () => {
    const font = (value: unknown) =>
      migrate({ version: 4, settings: { font: value } }, 1).settings.font;
    expect(font('nunito')).toBe('nunito');
    expect(font('pixel')).toBe('pixel');
    expect(font('comic')).toBe('plain');
    expect(font(undefined)).toBe('plain');
  });

  test('the theme keeps light or dark, and anything else is auto', () => {
    const theme = (value: unknown) =>
      migrate({ version: 4, settings: { theme: value } }, 1).settings.theme;
    expect(theme('dark')).toBe('dark');
    expect(theme('light')).toBe('light');
    expect(theme('neon')).toBe('auto');
    expect(theme(undefined)).toBe('auto');
  });

  test('folded bands keep only real, unrepeated bands', () => {
    expect(
      migrate(
        {
          version: 4,
          settings: { collapsedBands: ['backyard', 'nope', 'backyard', 3] },
        },
        1
      ).settings.collapsedBands
    ).toEqual(['backyard']);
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

test('saves that already built a workshop get its craft upgrade', () => {
  const old = makeState({
    upgrades: ['gnomeVillage', 'wormFarming'],
    buildings: { pottingShed: 1 },
  });
  const loaded = deserialize(serialize(old, 0), 0);
  expect(loaded.upgrades).toContain('soilMixing');
  expect(loaded.upgrades).not.toContain('gemCutting');
});

describe('offline progress', () => {
  // 1 cabbage group: 1/s × 1.03 (two achievements) × the pollinator bonus,
  // × the average of day (+10%) and night (−10%)
  const PER_SEC = 1.03 * (1 + POLLINATOR_BONUS) * 1.025;
  const earning = makeState({
    plots: { cabbage: { unlocked: true, kaleidoscopes: 1 } },
    achievements: ['firstRelease', 'released.cabbage.1'],
    lastSaved: 0,
  });

  test('catches up the time away and reports it', () => {
    const s = applyOfflineProgress(earning, 120_000);
    expect(s.resources.crystalis).toBeCloseTo(120 * PER_SEC);
    expect(s.offlineSummary?.seconds).toBe(120);
    expect(s.offlineSummary?.gained.crystalis).toBeCloseTo(120 * PER_SEC);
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
    expect(loadGame(storage, 60_000).resources.crystalis).toBeCloseTo(
      60 * PER_SEC
    );
  });

  test('random events are skipped while away', () => {
    const s = applyOfflineProgress(
      { ...earning, stats: { ...earning.stats, timePlayed: 10_000 } },
      3600 * 1000
    );
    expect(s.stats.eventsSeen).toBe(0);
  });
});
