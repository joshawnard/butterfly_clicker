// Late-game additions: crafts, gatherers that keep up, milestones, seasons.
import {
  ACHIEVEMENTS,
  CRAFT_IDS,
  CRAFT_UPGRADE_IDS,
  MASTERWORK,
  MATERIAL_PAIRS,
  PLOT_IDS,
  RESOURCES,
  SEASON,
  seasonReward,
  UPGRADES,
  masterworkUpgradeId,
} from './config';
import { checkAchievements } from './achievements';
import type { DeityId } from './deities';
import { gameReducer } from './reducer';
import { migrate } from './save';
import {
  availableUpgrades,
  canStartSeason,
  clickPower,
  gardenIncome,
  gardenShare,
  jobProduction,
  jobRawDrop,
  plotUnlockCost,
  upgradeGroup,
} from './selectors';
import { DeepPartial, GameState, makeState } from './state';

const workshops = ['gemCutting', 'soilMixing', 'pottery'] as const;
const openPlots = (n: number) =>
  Object.fromEntries(
    PLOT_IDS.slice(0, n).map((id) => [id, { unlocked: true }])
  );

test('each plot costs more to open than the one before', () => {
  const prices = PLOT_IDS.map((id) => plotUnlockCost(id).crystalis!);
  expect([...prices].sort((a, b) => a - b)).toEqual(prices);
});

describe('garden crafts', () => {
  test('cost materials and never Nectar', () => {
    for (const id of CRAFT_UPGRADE_IDS) {
      expect(upgradeGroup(id)).toBe('craft');
      for (const r of Object.keys(UPGRADES[id].cost))
        expect(RESOURCES[r as keyof typeof RESOURCES].kind).not.toBe('base');
    }
  });

  test('open with the plots, once the workshops are learned', () => {
    const crafts = (plots: number, upgrades: readonly string[]) =>
      availableUpgrades(
        makeState({ plots: openPlots(plots), upgrades } as never)
      ).filter((id) => UPGRADES[id].craft);
    expect(crafts(8, [])).toEqual([]);
    expect(crafts(7, workshops)).toEqual([]);
    expect(crafts(8, workshops)).toEqual([
      'craft.resinLanterns',
      'craft.wormTea',
    ]);
    // Every one-off craft, and the first level of each masterwork.
    expect(crafts(20, workshops)).toHaveLength(CRAFT_IDS.length + 3);
  });

  test('a masterwork offers its next, pricier level', () => {
    const first = masterworkUpgradeId('amberSundial', 1);
    const second = masterworkUpgradeId('amberSundial', 2);
    const s = makeState({
      plots: openPlots(MASTERWORK.plots),
      upgrades: [...workshops, first],
    });
    expect(availableUpgrades(s)).toContain(second);
    expect(availableUpgrades(s)).not.toContain(first);
    expect(UPGRADES[second].cost.prisms).toBeGreaterThan(
      UPGRADES[first].cost.prisms!
    );
  });
});

describe('Nectar Gatherers', () => {
  const garden = (workers: number, kaleidoscopes = 50) =>
    makeState({
      population: 40,
      jobs: { crystalMiner: workers },
      plots: { cabbage: { unlocked: true, plants: 5, kaleidoscopes } },
    });

  test('earn a share of garden income that levels off', () => {
    const [ten, twenty] = [10, 20].map((n) =>
      gardenShare(garden(n), 'crystalMiner')
    );
    expect(ten).toBeGreaterThan(0);
    expect(twenty).toBeGreaterThan(ten);
    // However many you hire, it never matches the garden itself.
    expect(gardenShare(garden(1e9), 'crystalMiner')).toBeLessThan(1);
    expect(gardenShare(garden(20), 'composter')).toBe(0);
  });

  test('grow with the garden, but find no more resin for it', () => {
    const small = garden(10, 50);
    const big = garden(10, 50_000);
    expect(jobProduction(big, 'crystalMiner')).toBeGreaterThan(
      jobProduction(small, 'crystalMiner')
    );
    expect(jobRawDrop(big, 'crystalMiner')).toBeCloseTo(
      jobRawDrop(small, 'crystalMiner')
    );
    expect(clickPower(big)).toBeGreaterThan(clickPower(small));
  });
});

describe('milestones', () => {
  const earns = (partial: DeepPartial<GameState>) => {
    const state = makeState(partial);
    checkAchievements(state);
    return state.achievements;
  };

  test('mark the long game', () => {
    expect(earns({ population: 100 })).toEqual(
      expect.arrayContaining(['town', 'gnomeCity'])
    );
    expect(earns({ stats: { chrysalisesOpened: 500 } })).toContain(
      'wingUnfolder'
    );
    expect(
      earns({ upgrades: CRAFT_IDS.map((id) => `craft.${id}` as const) })
    ).toEqual(expect.arrayContaining(['handmade', 'masterCrafter']));
    const full = Object.fromEntries(
      MATERIAL_PAIRS.flatMap(({ raw, refined }) => [
        [raw, 1e9],
        [refined, 1e9],
      ])
    );
    expect(earns({ resources: full })).toContain('fullShelves');
    expect(earns({})).not.toContain('fullShelves');
  });

  test('following every deity counts across renouncing them', () => {
    expect(
      earns({ devotion: { followed: ['sun', 'water', 'earth'] } })
    ).not.toContain('everyDeity');
    expect(
      earns({ devotion: { followed: ['sun', 'water', 'earth', 'fungi'] } })
    ).toContain('everyDeity');
  });

  test('an older save remembers who you follow and built for', () => {
    const old = JSON.parse(
      JSON.stringify(
        makeState({
          upgrades: ['shrine'],
          devotion: { deity: 'sun', wondersBuilt: ['fungi'] },
        })
      )
    );
    delete old.devotion.followed;
    delete old.seasons;
    for (const id of PLOT_IDS) delete old.plots[id].ready;
    const { devotion, seasons, plots } = migrate(old, 1);
    expect([...devotion.followed].sort()).toEqual(['fungi', 'sun']);
    expect(seasons).toEqual({ count: 0, blessings: [] });
    expect(plots.cabbage.ready).toBe(0);
  });
});

describe('a New Season', () => {
  const ending = (extra: DeepPartial<GameState> = {}) =>
    makeState({
      plots: Object.fromEntries(
        PLOT_IDS.map((id) => [id, { unlocked: true, kaleidoscopes: 5 }])
      ),
      upgrades: ['shrine'],
      population: 50,
      resources: { crystalis: 1e15 },
      achievements: ['allPlots'],
      stats: { clicks: 777 },
      settings: { theme: 'dark' },
      devotion: {
        deity: 'sun',
        complete: true,
        followed: ['sun'],
        wondersBuilt: ['sun'],
      },
      ...extra,
    });

  test('needs every plot and a finished wonder', () => {
    expect(canStartSeason(ending())).toBe(true);
    for (const s of [
      ending({ plots: { nickerbean: { unlocked: false } } }),
      ending({ devotion: { deity: 'sun', complete: false } }),
    ]) {
      expect(canStartSeason(s)).toBe(false);
      expect(gameReducer(s, { type: 'NEW_SEASON' })).toBe(s);
    }
  });

  test('starts over, keeping what lasts', () => {
    const s = gameReducer(ending(), { type: 'NEW_SEASON' });
    expect(PLOT_IDS.filter((id) => s.plots[id].unlocked)).toEqual(
      PLOT_IDS.filter((id) => makeState().plots[id].unlocked)
    );
    expect(s.population).toBe(0);
    expect(s.upgrades).toEqual([]);
    expect(s.resources.crystalis).toBe(makeState().resources.crystalis);
    expect(s.devotion).toMatchObject({
      deity: null,
      complete: false,
      followed: ['sun'],
      wondersBuilt: ['sun'],
    });
    expect(s.seasons).toEqual({ count: 1, blessings: ['sun'] });
    expect(s.achievements).toEqual(
      expect.arrayContaining(['allPlots', 'newSeason'])
    );
    expect(s.stats.clicks).toBe(777);
    expect(s.settings.theme).toBe('dark');
    expect(migrate(JSON.parse(JSON.stringify(s)), 1).seasons).toEqual(
      s.seasons
    );
  });

  test('its bonus and blessing last', () => {
    const plots = { cabbage: { unlocked: true, kaleidoscopes: 10 } };
    const before = gardenIncome(makeState({ plots }));
    const after = gardenIncome(
      makeState({ plots, seasons: { count: 1, blessings: ['water'] } })
    );
    expect(after / before).toBeCloseTo(1 + SEASON.gardenIncome);
    const sun = gardenIncome(
      makeState({ plots, seasons: { count: 1, blessings: ['sun'] } })
    );
    expect(sun).toBeGreaterThan(after);
  });

  test('finishing with the same deity again makes their reward grow', () => {
    const s = gameReducer(
      ending({ seasons: { count: 1, blessings: ['sun'] } }),
      { type: 'NEW_SEASON' }
    );
    expect(s.seasons).toEqual({ count: 2, blessings: ['sun', 'sun'] });
    expect(seasonReward('sun', 1).description).toBe(
      'Garden income +50%, Nectar Gatherers ×2.'
    );
    expect(seasonReward('sun', 2).description).toBe(
      'Garden income +75%, Nectar Gatherers ×2.5.'
    );
    // Savings grow too, but never reach nothing.
    const water = [1, 2, 3, 50].map(
      (n) => seasonReward('water', n).effects[0].value
    );
    expect(water[0]).toBe(-0.25);
    expect(water[1]).toBeCloseTo(-0.344, 3);
    expect(water[2]).toBeLessThan(water[1]);
    expect(water[3]).toBeGreaterThan(-1);
    const plots = { cabbage: { unlocked: true, kaleidoscopes: 10 } };
    const income = (blessings: DeityId[]) =>
      gardenIncome(makeState({ plots, seasons: { count: 2, blessings } }));
    expect(income(['sun', 'sun']) / income(['water', 'water'])).toBeCloseTo(
      1.75
    );
  });

  test('older saves keep credit for the seasons they repeated', () => {
    const load = (count: number, blessings: string[]) =>
      migrate(
        JSON.parse(
          JSON.stringify({ ...makeState(), seasons: { count, blessings } })
        ),
        1
      ).seasons.blessings;
    expect(load(3, ['sun'])).toEqual(['sun', 'sun', 'sun']);
    expect(load(3, ['sun', 'water'])).toEqual(['sun', 'sun', 'water']);
    expect(load(0, [])).toEqual([]);
  });

  test('all four blessings earn the last milestone', () => {
    const s = gameReducer(
      ending({ seasons: { count: 3, blessings: ['water', 'earth', 'fungi'] } }),
      { type: 'NEW_SEASON' }
    );
    expect(s.achievements).toContain('fourSeasons');
    expect(ACHIEVEMENTS.fourSeasons.label).toBe('Four Seasons');
  });
});
