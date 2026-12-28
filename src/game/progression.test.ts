// Phases 5–7: upgrade tree, achievements, random events.
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_IDS,
  BLEND_UPGRADE_IDS,
  EVENT_ROLL,
  EVENTS,
  PLOTS,
  PLOT_IDS,
  UPGRADES,
  UPGRADE_IDS,
  POLLINATOR_BONUS,
} from './config';
import { SUNRISE } from './daynight';
import {
  MILESTONE_PROGRESS,
  checkAchievements,
  isEarned,
} from './achievements';
import {
  EVENT_ELIGIBLE,
  aphidCover,
  aphidShare,
  applyEvent,
  eligibleEvents,
  pickEvent,
  repelChance,
  updateEvents,
  waspCover,
  waspShare,
} from './events';
import { gameReducer } from './reducer';
import { Rng } from './rng';
import { migrate } from './save';
import {
  achievementBonus,
  availableBlends,
  availableUpgrades,
  caterpillarSpawnPerPlant,
  grossProduction,
  nextGoal,
  releaseCost,
  resourceCap,
  speciesIncome,
  clickPower,
  gardenIncome,
  hatchRate,
  modifier,
  upgradeGroup,
} from './selectors';
import { GameState, makeState, mergeDeep } from './state';
import { advanceBy } from './tick';

describe('upgrade tree', () => {
  test('every prerequisite refers to a real upgrade, and there are no cycles', () => {
    const seen = new Set<string>();
    const visit = (id: string, path: string[]) => {
      expect(path).not.toContain(id);
      for (const req of UPGRADES[id as keyof typeof UPGRADES].requires
        .upgrades ?? []) {
        expect(UPGRADE_IDS).toContain(req);
        visit(req, [...path, id]);
      }
      seen.add(id);
    };
    UPGRADE_IDS.forEach((id) => visit(id, []));
    expect(seen.size).toBe(UPGRADE_IDS.length);
  });

  test('only upgrades with met prerequisites are offered, and not twice', () => {
    const start = makeState({ plots: { cabbage: { unlocked: true } } });
    expect(availableUpgrades(start)).toEqual(['gnomeVillage', 'sturdyGloves']);
    const village = { ...start, upgrades: ['gnomeVillage' as const] };
    expect(availableUpgrades(village)).toContain('ironPickaxes');
    expect(availableUpgrades(village)).not.toContain('gnomeVillage');
    expect(availableUpgrades(village)).not.toContain('prismLanterns');
  });

  test('the store groups upgrades by the material they cost', () => {
    expect(upgradeGroup('ironPickaxes')).toBe('crystalis');
    expect(upgradeGroup('prismLanterns')).toBe('prisms');
    expect(upgradeGroup('raisedBeds')).toBe('richLoam');
    expect(upgradeGroup('prismGreenhouse')).toBe('prisms');
  });

  test('additive and multiplicative effects stack', () => {
    const s = makeState({ upgrades: ['sturdyGloves', 'crystalPickaxes'] });
    expect(modifier(s, 'clickFlat')).toEqual({ add: 1, mult: 1 });
    expect(clickPower(s)).toBe(2);
    const garden = makeState({
      upgrades: ['gardenPaths', 'prismLanterns'],
      plots: { cabbage: { unlocked: true, kaleidoscopes: 10 } },
    });
    expect(gardenIncome(garden)).toBeCloseTo(
      10 * 1.25 * 1.25 * (1 + 10 * POLLINATOR_BONUS)
    );
  });

  test('buying an upgrade changes the derived value', () => {
    let s = makeState({
      resources: { ...UPGRADES.puddlingDishes.cost },
      upgrades: ['gnomeVillage', 'riverbankDigging'],
    });
    const before = hatchRate(s);
    s = gameReducer(s, { type: 'BUY_UPGRADE', upgrade: 'puddlingDishes' });
    expect(hatchRate(s)).toBeCloseTo(before * 1.2);
    expect(s.resources.clayPots).toBe(0);
    expect(s.resources.crystalis).toBe(0);
  });

  test('upgrades survive a save round trip', async () => {
    const { serialize, deserialize } = await import('./save');
    const s = makeState({ upgrades: ['gnomeVillage', 'geodeSifting'] });
    expect(deserialize(serialize(s), 1).upgrades).toEqual([
      'gnomeVillage',
      'geodeSifting',
    ]);
  });
});

describe('Nectar blends', () => {
  const plots = (n: number) =>
    Object.fromEntries(
      PLOT_IDS.slice(0, n).map((id) => [id, { unlocked: true }])
    );

  test('every species from the fifth on brings a few, sold cheapest first', () => {
    expect(availableBlends(makeState({ plots: plots(4) }))).toEqual([]);
    for (let n = 5; n <= PLOT_IDS.length; n++) {
      const more =
        availableBlends(makeState({ plots: plots(n) })).length -
        availableBlends(makeState({ plots: plots(n - 1) })).length;
      expect(more).toBeGreaterThanOrEqual(n >= 13 ? 4 : 2);
    }
    const prices = availableBlends(
      makeState({ plots: plots(PLOT_IDS.length) })
    ).map((id) => UPGRADES[id].cost.crystalis!);
    expect([...prices].sort((a, b) => a - b)).toEqual(prices);
    const labels = BLEND_UPGRADE_IDS.map((id) => UPGRADES[id].label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  test('each adds a percent or two, and one click buys all you can', () => {
    const [a, b, c] = BLEND_UPGRADE_IDS;
    const cost = (id: typeof a) => UPGRADES[id].cost.crystalis!;
    const s = makeState({
      plots: plots(5),
      resources: { crystalis: cost(a) + cost(b) + 1 },
    });
    const after = gameReducer(s, { type: 'BUY_BLENDS' });
    expect(after.upgrades).toEqual([a, b]);
    expect(after.upgrades).not.toContain(c);
    expect(after.resources.crystalis).toBeCloseTo(1);
    expect(UPGRADES[a].effects).toEqual([
      { target: 'gardenIncome', op: 'mult', value: 0.01 },
    ]);
    expect(gameReducer(after, { type: 'BUY_BLENDS' })).toBe(after);
  });
});

describe('next goal', () => {
  test('is the next species, held back by its scarcest part', () => {
    const s = makeState({
      plots: { cabbage: { unlocked: true, kaleidoscopes: 2 } },
      resources: { crystalis: PLOTS.clover.unlockCost / 2 },
    });
    const goal = nextGoal(s);
    expect(goal.label).toBe('White clover');
    expect(goal.progress).toBeCloseTo(0.5);
    expect(goal.eta).toBeCloseTo(PLOTS.clover.unlockCost / 2 / gardenIncome(s));
  });

  test('after the last species, it is the next garden expansion', () => {
    const s = makeState({
      plots: Object.fromEntries(PLOT_IDS.map((id) => [id, { unlocked: true }])),
      gardenExpansions: 7,
    });
    expect(nextGoal(s)).toMatchObject({ label: 'Wild Valley', eta: Infinity });
  });
});

describe('achievements', () => {
  test('every achievement has a check and a unique label', () => {
    for (const id of ACHIEVEMENT_IDS) {
      const def = ACHIEVEMENTS[id];
      expect(
        def.test !== undefined ||
          typeof MILESTONE_PROGRESS[id as keyof typeof MILESTONE_PROGRESS] ===
            'function'
      ).toBe(true);
      expect(def.label).toBeTruthy();
    }
    const labels = ACHIEVEMENT_IDS.map((id) => ACHIEVEMENTS[id].label);
    expect(new Set(labels).size).toBe(labels.length);
    expect(ACHIEVEMENT_IDS.length).toBeGreaterThan(90);
  });

  test.each([
    ['released.milkweed.25', { plots: { milkweed: { kaleidoscopes: 25 } } }],
    ['hatched.10000', { stats: { butterfliesHatched: 1e4 } }],
    ['earned.1000000', { stats: { crystalisEarned: 1e6 } }],
    ['sightings.7', { stats: { sightingsClicked: 7 } }],
    [
      'band.backyard',
      {
        plots: {
          cabbage: { unlocked: true },
          clover: { unlocked: true },
          thistle: { unlocked: true },
          nettle: { unlocked: true },
        },
      },
    ],
  ] as const)('generated %s triggers, and not before', (id, patch) => {
    expect(isEarned(makeState(), id)).toBe(false);
    const s = makeState(patch as Parameters<typeof makeState>[0]);
    checkAchievements(s);
    expect(s.achievements).toContain(id);
  });

  test.each([
    ['clicker', { stats: { clicks: 100 } }],
    ['clickFiend', { stats: { clicks: 1000 } }],
    ['metamorphosis', { stats: { butterfliesHatched: 1 } }],
    ['swarm', { stats: { butterfliesHatched: 1000 } }],
    ['tycoon', { stats: { crystalisEarned: 100_000 } }],
    ['firstGnome', { population: 1 }],
    ['hamlet', { population: 5 }],
    ['village', { population: 15 }],
    ['prismatic', { resources: { prisms: 1 } }],
    ['firstRelease', { plots: { cabbage: { kaleidoscopes: 1 } } }],
    ['gardenOfWonders', { plots: { cabbage: { kaleidoscopes: 25 } } }],
    [
      'allPlots',
      {
        plots: Object.fromEntries(
          PLOT_IDS.map((id) => [id, { unlocked: true }])
        ),
      },
    ],
  ] as const)('%s triggers', (id, patch) => {
    const s = makeState(patch as Parameters<typeof makeState>[0]);
    checkAchievements(s);
    expect(s.achievements).toContain(id);
  });

  test('a fresh game has none, and each is awarded once', () => {
    const s = makeState({ stats: { clicks: 150 } });
    checkAchievements(s);
    checkAchievements(s);
    expect(s.achievements).toEqual(['clicker']);
    expect(s.log.filter((l) => l.kind === 'achievement')).toHaveLength(1);
    const fresh = makeState();
    checkAchievements(fresh);
    expect(fresh.achievements).toEqual([]);
  });

  test('milestones add 2% garden income each, the rest 1%', () => {
    const s = makeState({
      achievements: ['clicker', 'clickFiend', 'hatched.10000'],
      plots: { cabbage: { unlocked: true, kaleidoscopes: 10 } },
    });
    expect(gardenIncome(s)).toBeCloseTo(
      10 * 1.05 * (1 + 10 * POLLINATOR_BONUS)
    );
  });
});

describe('random events', () => {
  const busy = (patch: Parameters<typeof makeState>[0] = {}) =>
    makeState(
      mergeDeep<Parameters<typeof makeState>[0]>(
        {
          resources: { water: 0, crystalis: 0 },
          plots: {
            cabbage: {
              unlocked: true,
              plants: 1,
              caterpillars: 100,
              butterflies: 100,
              kaleidoscopes: 1,
            },
          },
        },
        patch
      )
    );

  const fire = (state: GameState, id: Parameters<typeof applyEvent>[1]) => {
    const s = { ...state, plots: { ...state.plots } };
    applyEvent(s, id);
    return s;
  };

  test('aphids kill plants on the two lushest plots; gardeners help', () => {
    const garden = (gardeners: number) =>
      busy({
        upgrades: ['gnomeVillage'],
        population: 20,
        jobs: { gardener: gardeners },
        plots: {
          cabbage: { plants: 10 },
          clover: { unlocked: true, plants: 20, caterpillars: 200 },
          thistle: { unlocked: true, plants: 5 },
        },
      });
    const hit = fire(garden(0), 'aphids');
    expect(hit.plots.clover.plants).toBe(14);
    expect(hit.plots.cabbage.plants).toBe(7);
    expect(hit.plots.thistle.plants).toBe(5);
    // Fewer plants hold fewer caterpillars.
    expect(hit.plots.clover.caterpillars).toBe(140);
    expect(hit.log.at(-1)?.text).toBe(
      '🐛 Aphids swarmed the White clover and Wild petunia and killed 9 plants. Gardeners would help.'
    );
    // Three planted plots: three gardeners give full (90%) cover.
    expect(aphidShare(garden(3))).toBeCloseTo(0.1);
    const tended = fire(garden(3), 'aphids');
    expect(tended.plots.clover.plants).toBe(19);
    expect(tended.plots.cabbage.plants).toBe(10);
    expect(aphidShare(garden(1))).toBeCloseTo(0.7);
  });

  test('wasps kill caterpillars and eat butterflies; guardians help', () => {
    const raided = fire(busy({ upgrades: ['gnomeVillage'] }), 'waspRaid');
    expect(raided.plots.cabbage.caterpillars).toBeCloseTo(40);
    expect(raided.plots.cabbage.butterflies).toBeCloseTo(70);
    expect(raided.log.at(-1)?.text).toBe(
      '🐝 Wasps raided the garden: 60 caterpillars and 30 butterflies lost. Guardians would help.'
    );
    // One planted plot: one guardian is full cover.
    const guarded = busy({
      upgrades: ['gnomeVillage'],
      population: 10,
      jobs: { guardian: 1 },
    });
    expect(waspShare(guarded)).toBeCloseTo(0.1);
    const after = fire(guarded, 'waspRaid');
    expect(after.plots.cabbage.caterpillars).toBeCloseTo(94);
    expect(after.plots.cabbage.butterflies).toBeCloseTo(97);
    expect(after.log.at(-1)?.text).toMatch(/guardians fought some off/);
  });

  test('defenders sometimes turn a raid away before it lands', () => {
    const tended = busy({
      upgrades: ['gnomeVillage'],
      population: 10,
      jobs: { gardener: 1, guardian: 1 },
    });
    expect(aphidCover(tended)).toBe(1);
    expect(repelChance(aphidCover(tended))).toBeCloseTo(0.5);
    expect(repelChance(waspCover(busy({})))).toBe(0);
    // A low roll repels: nothing is lost and the cooldown still starts.
    const lucky = { next: () => 0.1 } as unknown as Rng;
    const s = { ...tended, plots: { ...tended.plots } };
    applyEvent(s, 'waspRaid', lucky);
    expect(s.plots.cabbage.caterpillars).toBe(100);
    expect(s.events.cooldowns.waspRaid).toBeGreaterThan(0);
    expect(s.log.at(-1)?.text).toMatch(/guardians chased them away/);
    applyEvent(s, 'aphids', lucky);
    expect(s.plots.cabbage.plants).toBe(tended.plots.cabbage.plants);
    expect(s.log.at(-1)?.text).toMatch(/gardeners shooed them off/);
    // A high roll lands, softened as before.
    const unlucky = { next: () => 0.9 } as unknown as Rng;
    applyEvent(s, 'waspRaid', unlucky);
    expect(s.plots.cabbage.caterpillars).toBeCloseTo(94);
  });

  test('attacks are rare next to the good events', () => {
    expect(EVENTS.aphids.weight).toBeLessThan(EVENTS.rainstorm.weight);
    expect(EVENTS.aphids.cooldownSec).toBeGreaterThanOrEqual(900);
    expect(EVENTS.waspRaid.cooldownSec).toBeGreaterThanOrEqual(1200);
  });

  test('a bigger garden needs more defenders', () => {
    const one = busy({ upgrades: ['gnomeVillage'], jobs: { gardener: 1 } });
    const two = busy({
      upgrades: ['gnomeVillage'],
      jobs: { gardener: 1 },
      plots: { clover: { unlocked: true, plants: 3 } },
    });
    expect(aphidShare(one)).toBeLessThan(aphidShare(two));
    expect(aphidShare(makeState())).toBe(1);
  });

  test('a rainstorm adds water up to the cap', () => {
    expect(fire(busy(), 'rainstorm').resources.water).toBe(200);
    expect(
      fire(busy({ resources: { water: 450 } }), 'rainstorm').resources.water
    ).toBe(500);
  });

  test('windfalls grow with the village and its stores', () => {
    const late = busy({
      upgrades: ['gnomeVillage', 'riverbankDigging'],
      population: 60,
      jobs: { waterCarrier: 60 },
      buildings: { rainBarrel: 20, compostBin: 100 },
    });
    // Three minutes of water, or a tenth of the store.
    const cap = resourceCap(late, 'water');
    expect(fire(late, 'rainstorm').resources.water).toBe(
      Math.floor(Math.max(cap / 10, grossProduction(late, 'water') * 180))
    );
    expect(fire(late, 'rainstorm').resources.water).toBeGreaterThan(5_000);
    expect(fire(late, 'leafFall').resources.fertilizer).toBeGreaterThan(5_000);
    expect(fire(late, 'mushroomFlush').resources.mushrooms).toBeGreaterThan(50);
    expect(fire(late, 'magpie').resources.clay).toBeGreaterThan(15);
  });

  /** Two planted plots with groups released, for fairies to choose from. */
  const blessed = () =>
    busy({
      resources: { water: 500 },
      plots: { clover: { unlocked: true, plants: 40, kaleidoscopes: 5 } },
    });

  test('a songbird plants a few more, and a fairy brings a release', () => {
    expect(fire(blessed(), 'songbird').plots.cabbage.plants).toBe(2);
    const s = blessed();
    const gift = fire(s, 'fairyGift').plots.cabbage.butterflies;
    expect(gift - s.plots.cabbage.butterflies).toBeGreaterThanOrEqual(
      releaseCost(s, 'cabbage')
    );
  });

  test('fairy blessings speed up or enrich one plot, then fade', () => {
    const s = blessed();
    const dusted = fire(s, 'fairyDust');
    expect(dusted.events.active[0].plot).toBe('cabbage');
    expect(hatchRate(dusted, 'cabbage')).toBeCloseTo(
      hatchRate(s, 'cabbage') * 3
    );
    expect(caterpillarSpawnPerPlant(dusted, 'cabbage')).toBeCloseTo(
      caterpillarSpawnPerPlant(s, 'cabbage') * 3
    );
    expect(hatchRate(dusted, 'clover')).toBeCloseTo(hatchRate(s, 'clover'));
    const bloomed = fire(s, 'fairyBloom');
    expect(speciesIncome(bloomed, 'cabbage')).toBeCloseTo(
      speciesIncome(s, 'cabbage') * 3
    );
    expect(speciesIncome(bloomed, 'clover')).toBeCloseTo(
      speciesIncome(s, 'clover')
    );
    const later = advanceBy(dusted, 181, { events: false });
    expect(later.events.active).toEqual([]);
    expect(hatchRate(later, 'cabbage')).toBeCloseTo(hatchRate(s, 'cabbage'));
  });

  test('saves keep a blessing and drop events they do not know', () => {
    const s = migrate({
      ...blessed(),
      events: {
        timer: 5,
        cooldowns: { fairyDust: 60, dragons: 9 },
        active: [
          { id: 'fairyDust', remaining: 50, plot: 'cabbage' },
          { id: 'fairyDust', remaining: 50, plot: 'nowhere' },
          { id: 'dragons', remaining: 50 },
        ],
      },
    });
    expect(s.events).toEqual({
      timer: 5,
      cooldowns: { fairyDust: 60 },
      active: [{ id: 'fairyDust', remaining: 50, plot: 'cabbage' }],
    });
  });

  test('a nectar flow gives 30s of income, at least 50', () => {
    expect(fire(makeState(), 'crystalVein').resources.crystalis).toBe(50);
    const rich = busy({ plots: { cabbage: { kaleidoscopes: 20 } } });
    // 20 groups earn 20/s (+ pollinator bonus) × 30s; Nectar has no cap
    expect(fire(rich, 'crystalVein').resources.crystalis).toBeCloseTo(
      20 * (1 + 20 * POLLINATOR_BONUS) * 30
    );
  });

  test('a festival boosts garden income for 60s, then ends', () => {
    let s = fire(busy(), 'festival');
    expect(gardenIncome(s)).toBeCloseTo(1 * 1.5);
    s = advanceBy(s, 61, { events: false });
    s = { ...s, clock: SUNRISE };
    expect(s.events.active).toEqual([]);
    expect(gardenIncome(s)).toBeCloseTo(1 + achievementBonus(s));
  });

  test('firing sets a cooldown and counts the event', () => {
    const s = fire(busy(), 'rainstorm');
    expect(s.events.cooldowns.rainstorm).toBe(240);
    expect(s.stats.eventsSeen).toBe(1);
    expect(eligibleEvents(s)).not.toContain('rainstorm');
  });

  test('eligibility follows the garden', () => {
    const empty = makeState();
    expect(EVENT_ELIGIBLE.aphids(empty)).toBe(false);
    expect(EVENT_ELIGIBLE.waspRaid(empty)).toBe(false);
    expect(EVENT_ELIGIBLE.festival(empty)).toBe(false);
    expect(eligibleEvents(empty)).toEqual(['crystalVein']);
    // Pests wait for the village, so there are defenders to send.
    expect(eligibleEvents(busy())).toEqual([
      'rainstorm',
      'festival',
      'crystalVein',
      'leafFall',
    ]);
    expect(eligibleEvents(busy({ upgrades: ['gnomeVillage'] }))).toEqual(
      expect.arrayContaining(['aphids', 'waspRaid', 'mushroomFlush'])
    );
    // Fairies and songbirds need a couple of plots to choose from.
    expect(eligibleEvents(blessed())).toEqual(
      expect.arrayContaining([
        'songbird',
        'fairyGift',
        'fairyDust',
        'fairyBloom',
      ])
    );
  });

  test('pickEvent is weighted', () => {
    expect(pickEvent(['aphids', 'festival'], 0)).toBe('aphids');
    expect(pickEvent(['aphids', 'festival'], 0.99)).toBe('festival');
  });

  test('no events during the grace period', () => {
    const s = busy();
    updateEvents(s, EVENT_ROLL.intervalSec, new Rng(1));
    expect(s.stats.eventsSeen).toBe(0);
  });

  test('a seed gives a deterministic event sequence', () => {
    const run = () => {
      let s = busy({ stats: { timePlayed: 1000 }, rngSeed: 99 });
      s = advanceBy(s, 3600);
      return s.log.filter((l) => l.kind === 'event').map((l) => l.text);
    };
    const first = run();
    expect(first.length).toBeGreaterThan(3);
    expect(run()).toEqual(first);
  });
});
