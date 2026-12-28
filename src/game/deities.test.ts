import {
  DEITY_KINDS,
  UPGRADES,
  UPGRADE_IDS,
  WONDER,
  wonderUpgradeId,
} from './config';
import { DEITIES, DEITY_IDS } from './deities';
import {
  DEITY_SPRITES,
  WONDER_SPRITES,
  WONDER_SPRITE_SIZE,
  partialWonder,
} from './deitySprites';
import { PLANT_SPRITE_SIZE, SOIL } from './plantSprites';
import { gameReducer } from './reducer';
import { applyOfflineProgress, migrate } from './save';
import {
  availableJobs,
  availableUpgrades,
  modifier,
  renounceCost,
  resourceCap,
  upgradeGroup,
  wonderEta,
  wonderLaborRate,
  wonderMaterials,
  wonderProgress,
} from './selectors';
import {
  DeepPartial,
  GameState,
  SAVE_VERSION,
  makeState,
  mergeDeep,
} from './state';
import { advance, advanceBy } from './tick';

const RICH = {
  crystalis: 1e15,
  water: 400,
  fertilizer: 400,
  mushrooms: 150,
  prisms: 100,
  clayPots: 100,
  richLoam: 100,
};

/** A village with a shrine, `builders` at work, following `deity`. */
const following = (
  deity: GameState['devotion']['deity'],
  patch: DeepPartial<GameState> = {}
) =>
  makeState(
    mergeDeep<DeepPartial<GameState>>(
      {
        upgrades: ['gnomeVillage', 'shrine'],
        population: 20,
        resources: RICH,
        devotion: { deity },
      },
      patch
    )
  );

describe('raising a shrine', () => {
  test('is a mid-game upgrade', () => {
    expect(UPGRADES.shrine.requires).toEqual({ plotsUnlocked: 10 });
    expect(UPGRADES.shrine.cost).toMatchObject({
      prisms: 40,
      clayPots: 40,
      mushrooms: 100,
    });
  });

  test('you choose a deity only once the shrine stands', () => {
    const none = gameReducer(makeState(), {
      type: 'CHOOSE_DEITY',
      deity: 'sun',
    });
    expect(none.devotion.deity).toBeNull();
    const s = gameReducer(makeState({ upgrades: ['shrine'] }), {
      type: 'CHOOSE_DEITY',
      deity: 'water',
    });
    expect(s.devotion.deity).toBe('water');
    expect(s.log.map((l) => l.text)).toContainEqual(
      expect.stringMatching(/^You follow Rillwen, the Rain Heron\./)
    );
    expect(s.achievements).toContain('shrine.devoted');
    // A second choice is ignored: renounce first.
    expect(
      gameReducer(s, { type: 'CHOOSE_DEITY', deity: 'sun' }).devotion.deity
    ).toBe('water');
  });
});

describe('blessings', () => {
  test.each(DEITY_IDS)('%s blesses while you follow them', (deity) => {
    const effects = DEITY_KINDS[deity].blessingEffects;
    const before = makeState();
    const after = following(deity);
    for (const e of effects) {
      expect(modifier(after, e.target)).not.toEqual(modifier(before, e.target));
    }
  });

  test('Rillwen holds more water', () => {
    expect(resourceCap(following('water'), 'water')).toBeCloseTo(
      resourceCap(makeState(), 'water') * 1.5
    );
  });
});

describe('building a wonder', () => {
  test('Wonder Builders appear once you follow a deity', () => {
    expect(availableJobs(following(null))).not.toContain('builder');
    expect(availableJobs(following('sun'))).toContain('builder');
  });

  test('labor grows with builders and slows when gnomes go hungry', () => {
    const five = following('earth', { jobs: { builder: 5 } });
    const ten = following('earth', { jobs: { builder: 10 } });
    // Fewer idle gnomes changes happiness a little, so not exactly double.
    expect(wonderLaborRate(ten) / wonderLaborRate(five)).toBeGreaterThan(1.8);
    const hungry = following('earth', {
      jobs: { builder: 10 },
      hunger: { starving: true },
    });
    expect(wonderLaborRate(hungry)).toBeLessThan(wonderLaborRate(ten));
    expect(wonderEta(following('earth'))).toBe(Infinity);
  });

  test('each 1% of labor uses 1% of every material', () => {
    const s = following('earth', { jobs: { builder: 10 } });
    const rate = wonderLaborRate(s);
    const next = advance(s, 10, { events: false });
    const share = (rate * 10) / WONDER.labor;
    expect(next.devotion.progress).toBeCloseTo(rate * 10);
    for (const [id, total] of Object.entries(DEITY_KINDS.earth.materials)) {
      expect(next.devotion.delivered[id as 'fertilizer']).toBeCloseTo(
        (total as number) * share
      );
    }
    expect(wonderMaterials(next).map((m) => m.resource)).toEqual([
      'fertilizer',
      'richLoam',
    ]);
  });

  test('builders wait when a material runs out, and say which', () => {
    const s = following('fungi', {
      jobs: { builder: 10 },
      resources: { clayPots: 0 },
    });
    const next = advance(s, 10, { events: false });
    expect(next.devotion.progress).toBe(0);
    expect(next.devotion.stalled).toBe('clayPots');
    expect(next.log.map((l) => l.text)).toContain(
      'Builders are waiting for Terra Cotta Pots.'
    );
    // Plenty of pots again: back to work, and the warning clears.
    const restocked = advance(
      { ...next, resources: { ...next.resources, clayPots: 100 } },
      1,
      { events: false }
    );
    expect(restocked.devotion.progress).toBeGreaterThan(0);
    expect(restocked.devotion.stalled).toBeNull();
  });

  test('finishing frees the builders and offers the gift', () => {
    const s = following('sun', {
      jobs: { builder: 10 },
      devotion: { progress: WONDER.labor - 1 },
    });
    const done = advance(s, 1, { events: false });
    expect(done.devotion.complete).toBe(true);
    expect(wonderProgress(done)).toBe(1);
    expect(done.jobs.builder).toBe(0);
    expect(done.devotion.wondersBuilt).toEqual(['sun']);
    expect(done.achievements).toContain('shrine.wonder.sun');
    expect(done.log.map((l) => l.text)).toContain(
      'The Sunstone Spire is complete! Aurelia offers the Crown of Noon.'
    );
    expect(availableJobs(done)).not.toContain('builder');
    expect(availableUpgrades(done)).toContain('wonder.sun');
    expect(availableUpgrades(following('water'))).not.toContain('wonder.water');
    // Nothing more is built or used once it's done.
    const later = advance(done, 60, { events: false });
    expect(later.devotion.progress).toBe(WONDER.labor);
  });

  test('each gift is in the Wonder store group and does what it says', () => {
    for (const deity of DEITY_IDS) {
      const id = wonderUpgradeId(deity);
      expect(UPGRADE_IDS).toContain(id);
      expect(upgradeGroup(id)).toBe('wonder');
      expect(UPGRADES[id].label).toBe(DEITIES[deity].gift);
      expect(UPGRADES[id].requires).toEqual({ deity, wonder: true });
      expect(UPGRADES[id].description).toContain(DEITY_KINDS[deity].gift);
    }
  });

  test('builders keep working while you are away', () => {
    const s = {
      ...following('water', { jobs: { builder: 10 } }),
      lastSaved: 0,
    };
    const back = applyOfflineProgress(s, 3_600_000);
    expect(back.devotion.progress).toBeGreaterThan(0);
    expect(back.offlineSummary!.wonderBuilt).toBeCloseTo(
      back.devotion.progress / WONDER.labor
    );
  });

  test('a full crew finishes in about a day of building', () => {
    const crew = following('sun', { jobs: { builder: 20 } });
    const hours = WONDER.labor / wonderLaborRate(crew) / 3600;
    expect(hours).toBeGreaterThan(3);
    expect(hours).toBeLessThan(10);
  });
});

describe('renouncing', () => {
  const finished = () =>
    following('earth', {
      upgrades: ['gnomeVillage', 'shrine', 'wonder.earth'],
      jobs: { builder: 3 },
      devotion: {
        progress: WONDER.labor,
        complete: true,
        delivered: { fertilizer: 20_000 },
        wondersBuilt: ['earth'],
      },
    });

  test('costs Nectar, loses the wonder and its gift, but not the record', () => {
    const s = finished();
    const cost = renounceCost(s).crystalis!;
    expect(cost).toBe(UPGRADES.shrine.cost.crystalis! * WONDER.renounceMult);
    const after = gameReducer(s, { type: 'RENOUNCE_DEITY' });
    expect(after.resources.crystalis).toBe(s.resources.crystalis - cost);
    expect(after.devotion).toMatchObject({
      deity: null,
      progress: 0,
      complete: false,
      delivered: {},
      renounced: 1,
      wondersBuilt: ['earth'],
    });
    expect(after.upgrades).not.toContain('wonder.earth');
    expect(after.jobs.builder).toBe(0);
    expect(renounceCost(after).crystalis).toBe(cost * 2);
    // Following someone new starts their wonder from scratch.
    const fresh = gameReducer(after, { type: 'CHOOSE_DEITY', deity: 'fungi' });
    expect(fresh.devotion).toMatchObject({
      deity: 'fungi',
      progress: 0,
      renounced: 1,
    });
  });

  test("can't be done without the Nectar, or with no deity", () => {
    const poor = finished();
    poor.resources.crystalis = 0;
    expect(gameReducer(poor, { type: 'RENOUNCE_DEITY' }).devotion.deity).toBe(
      'earth'
    );
    const none = following(null);
    expect(gameReducer(none, { type: 'RENOUNCE_DEITY' })).toBe(none);
  });
});

describe('saves', () => {
  test('a v3 save loads with an empty shrine and no builders', () => {
    const s = migrate({ version: 3, population: 4, jobs: { forager: 2 } }, 1);
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.devotion.deity).toBeNull();
    expect(s.devotion.wondersBuilt).toEqual([]);
    expect(s.jobs.builder).toBe(0);
  });

  test('odd devotion data is cleaned up', () => {
    const s = migrate(
      {
        version: 4,
        devotion: {
          deity: 'moon',
          progress: 50,
          stalled: 'gold',
          renounced: 2.7,
          wondersBuilt: ['sun', 'sun', 'nope'],
        },
      },
      1
    );
    expect(s.devotion).toMatchObject({
      deity: null,
      progress: 0,
      stalled: null,
      renounced: 2,
      wondersBuilt: ['sun'],
    });
    const kept = migrate(
      {
        version: 4,
        devotion: {
          deity: 'fungi',
          progress: 1234,
          delivered: { mushrooms: 40, clayPots: 'x' },
          stalled: 'richLoam',
        },
      },
      1
    );
    expect(kept.devotion).toMatchObject({
      deity: 'fungi',
      progress: 1234,
      delivered: { mushrooms: 40 },
      stalled: 'richLoam',
    });
  });

  test('a save survives a round trip of whole runs', () => {
    const s = advanceBy(following('fungi', { jobs: { builder: 5 } }), 30, {
      events: false,
    });
    s.devotion.followed = ['sun', 'fungi'];
    expect(migrate(JSON.parse(JSON.stringify(s)), 1).devotion).toEqual(
      s.devotion
    );
  });
});

describe('sprites', () => {
  const check = (def: (typeof DEITY_SPRITES)['sun'], size: number) => {
    expect(def.rows).toHaveLength(size);
    const palette = { ...SOIL, ...def.palette };
    for (const row of def.rows) {
      expect(row).toHaveLength(size);
      for (const ch of row) if (ch !== '.') expect(palette[ch]).toBeDefined();
    }
  };

  test.each(DEITY_IDS)('%s has a 16×16 portrait and a 24×24 wonder', (id) => {
    check(DEITY_SPRITES[id], PLANT_SPRITE_SIZE);
    check(WONDER_SPRITES[id], WONDER_SPRITE_SIZE);
  });

  test('no two look the same', () => {
    for (const set of [DEITY_SPRITES, WONDER_SPRITES]) {
      const drawings = DEITY_IDS.map((id) => set[id].rows.join());
      expect(new Set(drawings).size).toBe(DEITY_IDS.length);
    }
  });

  test('a wonder under construction is scaffolding above the built rows', () => {
    const def = WONDER_SPRITES.water;
    const half = partialWonder(def, 12);
    expect(half.rows.slice(12)).toEqual(def.rows.slice(12));
    for (const [y, row] of half.rows.slice(0, 12).entries()) {
      expect(row.replace(/[^.]/g, 'x')).toBe(def.rows[y].replace(/[^.]/g, 'x'));
      expect(row).toMatch(/^[.~|]*$/);
    }
    check(partialWonder(def, 0), WONDER_SPRITE_SIZE);
  });
});

describe('wonder materials', () => {
  test("the Sunstone Spire's Nectar is priced for when the shrine opens", () => {
    const shrine = UPGRADES.shrine.cost.crystalis!;
    const nectar = DEITY_KINDS.sun.materials.crystalis!;
    expect(nectar).toBeLessThanOrEqual(30 * shrine);
    // One builder draws about ten thousand Nectar a second, not all your
    // income.
    expect(nectar / WONDER.labor).toBeLessThan(10_000);
  });
});
