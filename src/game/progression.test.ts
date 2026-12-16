// Phases 5–7: upgrade tree, achievements, random events.
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_IDS,
  EVENT_ROLL,
  EVENTS,
  PLOT_IDS,
  UPGRADES,
  UPGRADE_IDS,
  POLLINATOR_BONUS,
} from './config';
import { MILESTONE_CHECKS, checkAchievements, isEarned } from './achievements';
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
import {
  achievementBonus,
  availableUpgrades,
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

describe('achievements', () => {
  test('every achievement has a check and a unique label', () => {
    for (const id of ACHIEVEMENT_IDS) {
      const def = ACHIEVEMENTS[id];
      expect(
        def.test !== undefined ||
          typeof MILESTONE_CHECKS[id as keyof typeof MILESTONE_CHECKS] ===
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
      '🐛 Aphids swarmed the White clover and Cabbage and killed 9 plants. Gardeners would help.'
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
    ]);
    expect(eligibleEvents(busy({ upgrades: ['gnomeVillage'] }))).toHaveLength(
      5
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
