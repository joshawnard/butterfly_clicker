// Mushrooms: gnome food, Foragers, hunger, mushroom kinds and saves.
import {
  BUILDINGS,
  GNOMES,
  GNOME_UPKEEP,
  HAPPINESS,
  JOB_IDS,
  MUSHROOM_UPGRADE_IDS,
  PLOTS,
  PLOT_IDS,
  RESOURCES,
  UPGRADES,
  mushroomUpgradeId,
} from './config';
import { MUSHROOMS, MUSHROOM_IDS } from './mushrooms';
import { MOSS, MUSHROOM_SPRITES } from './mushroomSprites';
import { PLANT_SPRITE_SIZE, SOIL } from './plantSprites';
import { gameReducer } from './reducer';
import { migrate, migrateV2 } from './save';
import {
  MAX_CLUSTERS,
  availableUpgrades,
  clusterLayout,
  gnomeUpkeep,
  happiness,
  hireCost,
  jobProduction,
  mushroomBalance,
  ownedMushrooms,
  refineCapacity,
  resourceCap,
  upgradeGroup,
} from './selectors';
import { DeepPartial, GameState, SAVE_VERSION, makeState } from './state';
import { advanceBy } from './tick';

const noEvents = { events: false };

/** A village of `population` gnomes, all idle unless jobs say otherwise. */
const village = (patch: DeepPartial<GameState> = {}) =>
  makeState({
    upgrades: ['gnomeVillage'],
    buildings: { burrowHouse: 10 },
    ...patch,
  });

const logText = (s: GameState) => s.log.map((l) => l.text).join('\n');

describe('the mushroom resource', () => {
  test('a base resource with storage, starting at 10', () => {
    expect(RESOURCES.mushrooms.kind).toBe('base');
    expect(resourceCap(makeState(), 'mushrooms')).toBe(200);
    expect(makeState().resources.mushrooms).toBe(10);
  });

  test('mining mushrooms gives 1 and counts as foraged', () => {
    const s = gameReducer(makeState(), { type: 'MINE', resource: 'mushrooms' });
    expect(s.resources.mushrooms).toBe(11);
    expect(s.stats.mushroomsForaged).toBe(1);
  });

  test('mushroom clicks never turn up raw goods', () => {
    let s = makeState({}, 3);
    for (let i = 0; i < 500; i++) {
      s = gameReducer(s, { type: 'MINE', resource: 'mushrooms' });
    }
    expect(s.lastFind).toBeNull();
  });

  test('baskets and root cellars grow storage in steps', () => {
    const s = makeState({ buildings: { mushroomBasket: 2, rootCellar: 1 } });
    expect(resourceCap(s, 'mushrooms')).toBeCloseTo(200 * 1.2 ** 2 * 1.25);
    expect(BUILDINGS.rootCellar.requires.upgrades).toEqual(['pottery']);
  });
});

describe('Foragers and upkeep', () => {
  test('every gnome eats; Foragers gather', () => {
    const s = village({ population: 8, jobs: { forager: 2 } });
    expect(gnomeUpkeep(s)).toBeCloseTo(8 * GNOME_UPKEEP.perGnomePerSec);
    expect(jobProduction(s, 'forager')).toBeGreaterThan(0);
    expect(mushroomBalance(s)).toBeCloseTo(
      jobProduction(s, 'forager') - gnomeUpkeep(s)
    );
  });

  test('the pantry drains with population', () => {
    const small = advanceBy(
      village({ population: 2, resources: { mushrooms: 100 } }),
      10,
      noEvents
    );
    const big = advanceBy(
      village({ population: 8, resources: { mushrooms: 100 } }),
      10,
      noEvents
    );
    expect(small.resources.mushrooms).toBeCloseTo(
      100 - 2 * GNOME_UPKEEP.perGnomePerSec * 10
    );
    expect(big.resources.mushrooms).toBeCloseTo(
      100 - 8 * GNOME_UPKEEP.perGnomePerSec * 10
    );
  });

  test('hiring costs Mushrooms, more for every gnome', () => {
    const s = village({ population: 10 });
    expect(hireCost(village()).mushrooms).toBe(15);
    expect(hireCost(s).mushrooms).toBe(
      Math.ceil(15 * GNOMES.hireMushroomGrowth ** 10)
    );
  });
});

describe('hunger', () => {
  const hungry = () =>
    village({ population: 6, jobs: { crystalMiner: 3 }, resources: {} });
  const empty = (s: GameState) => ({
    ...s,
    resources: { ...s.resources, mushrooms: 0 },
  });

  test('starving costs happiness at once, and is logged once', () => {
    const fed = village({
      population: 6,
      jobs: { crystalMiner: 3 },
      resources: { mushrooms: 200 },
    });
    const s = advanceBy(empty(hungry()), 3, noEvents);
    expect(s.hunger.starving).toBe(true);
    expect(happiness(s)).toBeCloseTo(happiness(fed) - HAPPINESS.hungerPenalty);
    expect(logText(s).match(/hungry/g)).toHaveLength(1);
  });

  test('nobody leaves during the grace period', () => {
    const s = advanceBy(empty(hungry()), GNOME_UPKEEP.graceSec - 1, noEvents);
    expect(s.population).toBe(6);
  });

  test('after it, idle gnomes leave first, one every few seconds', () => {
    const s = advanceBy(
      empty(hungry()),
      GNOME_UPKEEP.graceSec + 3 * GNOME_UPKEEP.leaveEverySec + 0.5,
      noEvents
    );
    expect(s.population).toBe(3);
    expect(s.jobs.crystalMiner).toBe(3);
    expect(s.stats.gnomesLeft).toBe(3);
    expect(logText(s)).toMatch(/hungry gnome packed up and left/);
  });

  test('then workers from the busiest job, but never the last Forager', () => {
    const start = empty(
      village({ population: 4, jobs: { forager: 1, composter: 3 } })
    );
    // Make the Forager useless so they stay hungry the whole time.
    const s = advanceBy(
      { ...start, buffs: [] },
      GNOME_UPKEEP.graceSec + 10 * GNOME_UPKEEP.leaveEverySec,
      noEvents
    );
    expect(s.jobs.forager).toBe(1);
    expect(s.jobs.composter).toBeLessThan(3);
  });

  test('food again resets the hunger and logs it', () => {
    let s = advanceBy(empty(hungry()), 10, noEvents);
    expect(s.hunger.seconds).toBeGreaterThan(0);
    s = { ...s, resources: { ...s.resources, mushrooms: 200 } };
    s = advanceBy(s, 1, noEvents);
    expect(s.hunger).toEqual({ starving: false, seconds: 0, leaveTimer: 0 });
    expect(logText(s)).toMatch(/fed again/);
  });

  test('an empty village never goes hungry', () => {
    const s = advanceBy(
      makeState({ resources: { mushrooms: 0 } }),
      60,
      noEvents
    );
    expect(s.hunger.starving).toBe(false);
  });
});

describe('mushroom kinds', () => {
  test('one upgrade per kind, unlocking in order', () => {
    expect(MUSHROOM_UPGRADE_IDS).toHaveLength(MUSHROOM_IDS.length);
    const v = village({ resources: { crystalis: 1e30 } });
    expect(availableUpgrades(v)).toContain('mushroom.oyster');
    expect(availableUpgrades(v)).not.toContain('mushroom.shaggyMane');
    MUSHROOM_IDS.slice(1).forEach((kind, i) => {
      expect(UPGRADES[mushroomUpgradeId(kind)].requires.upgrades).toEqual([
        mushroomUpgradeId(MUSHROOM_IDS[i]),
      ]);
    });
  });

  test('each costs Mushrooms, later ones refined goods too', () => {
    for (const id of MUSHROOM_UPGRADE_IDS) {
      expect(UPGRADES[id].cost.mushrooms).toBeGreaterThan(0);
      expect(upgradeGroup(id)).toBe('mushroomKinds');
    }
    expect(UPGRADES['mushroom.kingBolete'].cost.prisms).toBeGreaterThan(0);
  });

  test('descriptions name the Forager boost once', () => {
    expect(UPGRADES['mushroom.oyster'].description).toBe(
      'Grow Oyster mushrooms: Foragers +25%.'
    );
    for (const id of MUSHROOM_UPGRADE_IDS) {
      expect(UPGRADES[id].description.match(/Foragers/g)).toHaveLength(1);
    }
  });

  test('every kind boosts Foragers', () => {
    const base = village({ population: 4, jobs: { forager: 4 } });
    for (const id of MUSHROOM_UPGRADE_IDS) {
      const s = { ...base, upgrades: [...base.upgrades, id] };
      expect(jobProduction(s, 'forager')).toBeGreaterThan(
        jobProduction(base, 'forager')
      );
    }
  });

  const withKind = (kind: (typeof MUSHROOM_IDS)[number], s = village()) => ({
    ...s,
    upgrades: [...s.upgrades, mushroomUpgradeId(kind)],
  });

  test('perks change the right numbers', () => {
    const v = village({
      population: 10,
      jobs: { gemCutter: 1 },
      buildings: { gemWorkshop: 1 },
    });
    expect(resourceCap(withKind('shaggyMane'), 'mushrooms')).toBeCloseTo(250);
    expect(happiness(withKind('chanterelle', v))).toBeCloseTo(happiness(v) + 5);
    expect(hireCost(withKind('morel', v)).mushrooms).toBeLessThan(
      hireCost(v).mushrooms!
    );
    expect(gnomeUpkeep(withKind('chickenOfTheWoods', v))).toBeCloseTo(
      gnomeUpkeep(v) * 0.85
    );
    expect(refineCapacity(withKind('lionsMane', v), 'gemCutter')).toBeCloseTo(
      refineCapacity(v, 'gemCutter') * 1.15
    );
    const bolete = withKind('kingBolete', v);
    for (const job of JOB_IDS.filter((j) => j !== 'forager')) {
      expect(UPGRADES['mushroom.kingBolete'].effects).toContainEqual({
        target: `job.${job}`,
        op: 'mult',
        value: 0.1,
      });
    }
    expect(ownedMushrooms(bolete)).toEqual(['kingBolete']);
  });

  test('gated by plots, priced like the plot that opens them', () => {
    const def = UPGRADES['mushroom.morel'];
    expect(def.requires.plotsUnlocked).toBe(8);
    expect(def.cost.crystalis).toBe(PLOTS[PLOT_IDS[7]].unlockCost);
  });

  test('every kind has field-guide text', () => {
    for (const kind of MUSHROOM_IDS) {
      expect(MUSHROOMS[kind].scientific).toBeTruthy();
      expect(MUSHROOMS[kind].fact.length).toBeGreaterThan(20);
    }
  });
});

describe('Mushroom Garden layout', () => {
  test('one cluster per kind plus one per Forager, capped', () => {
    expect(clusterLayout([], 5)).toEqual([]);
    expect(clusterLayout(['oyster', 'morel'], 3)).toEqual([
      'oyster',
      'morel',
      'oyster',
      'morel',
      'oyster',
    ]);
    expect(clusterLayout(['oyster'], 999)).toHaveLength(MAX_CLUSTERS);
  });
});

describe('mushroom sprites', () => {
  test('one per kind', () => {
    expect(Object.keys(MUSHROOM_SPRITES)).toEqual([...MUSHROOM_IDS]);
  });

  test.each(MUSHROOM_IDS)('%s is 16×16 and only uses its palette', (id) => {
    const { rows, palette } = MUSHROOM_SPRITES[id];
    expect(rows).toHaveLength(PLANT_SPRITE_SIZE);
    const keys = { ...SOIL, ...MOSS, ...palette };
    for (const row of rows) {
      expect(row).toHaveLength(PLANT_SPRITE_SIZE);
      for (const ch of row) if (ch !== '.') expect(keys).toHaveProperty(ch);
    }
  });

  test('no two look the same', () => {
    const drawings = MUSHROOM_IDS.map((id) => MUSHROOM_SPRITES[id].rows.join());
    expect(new Set(drawings).size).toBe(MUSHROOM_IDS.length);
  });
});

describe('saves from before mushrooms', () => {
  test('v2 villages get a full pantry and enough Foragers', () => {
    const s = migrate(
      {
        version: 2,
        population: 20,
        upgrades: ['gnomeVillage'],
        buildings: { burrowHouse: 2 },
        jobs: { crystalMiner: 15, composter: 3 },
        resources: { crystalis: 50 },
      },
      1
    );
    expect(s.version).toBe(SAVE_VERSION);
    expect(s.resources.mushrooms).toBe(RESOURCES.mushrooms.baseCap);
    // Idle gnomes go first, then the busiest job.
    expect(s.jobs.forager).toBe(11);
    expect(s.jobs.composter).toBe(3);
    expect(s.jobs.crystalMiner).toBe(6);
    expect(mushroomBalance(s)).toBeGreaterThan(0);
    expect(s.log.at(-1)?.text).toMatch(/now eat Mushrooms/);
  });

  test('an empty glade is left alone', () => {
    const s = migrate({ version: 2, resources: { crystalis: 5 } }, 1);
    expect(s.jobs.forager).toBe(0);
    expect(s.log).toEqual([]);
    expect(migrateV2({ version: 2 }).version).toBe(3);
  });
});
