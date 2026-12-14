import { GNOMES, PLOTS, POLLINATOR_BONUS } from './config';
import { gameReducer, normalizeJobs } from './reducer';
import {
  buildingCost,
  hireCost,
  plantCost,
  releaseCost,
  seedCost,
} from './selectors';
import { GameState, makeState } from './state';

const run = (
  state: GameState,
  ...actions: Parameters<typeof gameReducer>[1][]
) => actions.reduce(gameReducer, state);

const lastLog = (state: GameState) => state.log[state.log.length - 1]?.text;

describe('MINE', () => {
  test('a click gives 1 Nectar with no income', () => {
    const s = run(makeState(), { type: 'MINE', resource: 'crystalis' });
    expect(s.resources.crystalis).toBe(1);
    expect(s.stats.clicks).toBe(1);
    expect(s.stats.crystalisEarned).toBe(1);
  });

  test('clicks scale with income (5% of Nectar per second)', () => {
    const s = makeState({
      plots: { cabbage: { unlocked: true, kaleidoscopes: 10 } },
    });
    // 10 groups × 1/s × pollinator bonus → 1 + 5% of that
    const income = 10 * (1 + 10 * POLLINATOR_BONUS);
    expect(
      run(s, { type: 'MINE', resource: 'crystalis' }).resources.crystalis
    ).toBeCloseTo(1 + 0.05 * income);
  });

  test('fertilizer and water clicks give 1', () => {
    const s = run(
      makeState(),
      { type: 'MINE', resource: 'fertilizer' },
      { type: 'MINE', resource: 'water' }
    );
    expect(s.resources.fertilizer).toBe(1);
    expect(s.resources.water).toBe(11);
  });

  test('Nectar has no cap, but fertilizer mining stops at its cap', () => {
    const rich = run(makeState({ resources: { crystalis: 1e9 } }), {
      type: 'MINE',
      resource: 'crystalis',
    });
    expect(rich.resources.crystalis).toBe(1e9 + 1);
    const full = run(makeState({ resources: { fertilizer: 500 } }), {
      type: 'MINE',
      resource: 'fertilizer',
    });
    expect(full.resources.fertilizer).toBe(500);
  });
});

describe('UNLOCK_PLOT', () => {
  test('spends the price and unlocks', () => {
    const s = run(makeState({ resources: { crystalis: 50 } }), {
      type: 'UNLOCK_PLOT',
      plot: 'cabbage',
    });
    expect(s.plots.cabbage.unlocked).toBe(true);
    expect(s.resources.crystalis).toBe(0);
  });

  test("can't afford: nothing changes except a warning", () => {
    const before = makeState({ resources: { crystalis: 29 } });
    const s = run(before, { type: 'UNLOCK_PLOT', plot: 'cabbage' });
    expect(s.plots.cabbage.unlocked).toBe(false);
    expect(s.resources.crystalis).toBe(29);
    expect(lastLog(s)).toMatch(/Not enough/);
  });

  test('plots unlock in order', () => {
    const s = run(makeState({ resources: { crystalis: 500 } }), {
      type: 'UNLOCK_PLOT',
      plot: 'fennel',
    });
    expect(s.plots.fennel.unlocked).toBe(false);
    expect(lastLog(s)).toMatch(/previous plot/);
  });
});

describe('seeds and planting', () => {
  const unlocked = makeState({
    resources: { crystalis: 100, fertilizer: 100 },
    plots: { cabbage: { unlocked: true } },
  });

  test('BUY_SEED spends Nectar for one seed', () => {
    const s = run(unlocked, { type: 'BUY_SEED', plot: 'cabbage' });
    expect(s.plots.cabbage.seeds).toBe(1);
    expect(s.resources.crystalis).toBe(100 - PLOTS.cabbage.seedCost);
  });

  test('each seed held or planted makes the next ×1.15 dearer', () => {
    const s = makeState({
      plots: { cabbage: { unlocked: true, seeds: 1, plants: 1 } },
    });
    expect(seedCost(s, 'cabbage').crystalis).toBe(
      Math.ceil(PLOTS.cabbage.seedCost * 1.15 ** 2)
    );
  });

  test('BUY_SEED on a locked plot does nothing', () => {
    expect(run(unlocked, { type: 'BUY_SEED', plot: 'fennel' })).toBe(unlocked);
  });

  test('PLANT turns a seed into a plant for fertilizer that scales ×1.15', () => {
    const withSeeds = makeState({
      resources: { fertilizer: 100 },
      plots: { cabbage: { unlocked: true, seeds: 2 } },
    });
    const first = plantCost(withSeeds, 'cabbage').fertilizer!;
    const s1 = run(withSeeds, { type: 'PLANT', plot: 'cabbage' });
    const second = plantCost(s1, 'cabbage').fertilizer!;
    expect(first).toBe(PLOTS.cabbage.plantFertilizerBase);
    expect(second).toBe(Math.ceil(first * 1.15));
    expect(s1.plots.cabbage).toMatchObject({ seeds: 1, plants: 1 });
    expect(s1.resources.fertilizer).toBe(100 - first);
  });

  test('PLANT without a seed or fertilizer fails', () => {
    const noSeed = makeState({
      resources: { fertilizer: 100 },
      plots: { cabbage: { unlocked: true } },
    });
    expect(run(noSeed, { type: 'PLANT', plot: 'cabbage' })).toBe(noSeed);

    const noFert = makeState({
      plots: { cabbage: { unlocked: true, seeds: 1 } },
    });
    const s = run(noFert, { type: 'PLANT', plot: 'cabbage' });
    expect(s.plots.cabbage.plants).toBe(0);
    expect(lastLog(s)).toMatch(/Not enough/);
  });

  test('upgrades make seeds and planting cheaper', () => {
    const s = makeState({
      upgrades: ['seedlingPots', 'loamMulch'],
      plots: { cabbage: { unlocked: true } },
    });
    expect(seedCost(s, 'cabbage').crystalis).toBe(
      Math.ceil(PLOTS.cabbage.seedCost * 0.75)
    );
    expect(plantCost(s, 'cabbage').fertilizer).toBe(
      Math.ceil(PLOTS.cabbage.plantFertilizerBase * 0.75)
    );
  });
});

describe('RELEASE', () => {
  test('moves butterflies into the garden for rising costs', () => {
    let s = makeState({
      plots: { cabbage: { unlocked: true, butterflies: 100 } },
    });
    const base = PLOTS.cabbage.releaseBase;
    expect(releaseCost(s, 'cabbage')).toBe(base);
    s = run(s, { type: 'RELEASE', plot: 'cabbage' });
    expect(s.plots.cabbage).toMatchObject({
      butterflies: 100 - base,
      kaleidoscopes: 1,
    });
    expect(releaseCost(s, 'cabbage')).toBe(Math.ceil(base * 1.12));
  });

  test('needs whole butterflies', () => {
    const s = run(
      makeState({ plots: { cabbage: { unlocked: true, butterflies: 9.9 } } }),
      { type: 'RELEASE', plot: 'cabbage' }
    );
    expect(s.plots.cabbage.kaleidoscopes).toBe(0);
  });

  test('Sun Catchers make releasing 15% cheaper', () => {
    const s = makeState({ upgrades: ['sunCatchers'] });
    expect(releaseCost(s, 'fennel')).toBe(
      Math.ceil(PLOTS.fennel.releaseBase * 0.85)
    );
  });
});

describe('gnomes', () => {
  const village = makeState({
    resources: { crystalis: 10_000, mushrooms: 200 },
    upgrades: ['gnomeVillage'],
    buildings: { gnomeHut: 1 },
  });

  test('HIRE_GNOME needs the village', () => {
    const s = makeState({
      resources: { crystalis: 1000 },
      buildings: { gnomeHut: 1 },
    });
    expect(run(s, { type: 'HIRE_GNOME' })).toBe(s);
  });

  test('hire cost starts at 500 and scales ×1.15 per gnome', () => {
    expect(hireCost(village).crystalis).toBe(500);
    const s = run(village, { type: 'HIRE_GNOME' });
    expect(s.population).toBe(1);
    expect(s.resources.crystalis).toBe(9500);
    expect(hireCost(s).crystalis).toBe(575);
    // Each gnome also needs Mushrooms: 15 × growth^n.
    expect(s.resources.mushrooms).toBe(185);
    expect(hireCost(s).mushrooms).toBe(
      Math.ceil(15 * GNOMES.hireMushroomGrowth)
    );
  });

  test('housing limits population', () => {
    const s = run(
      village,
      { type: 'HIRE_GNOME' },
      { type: 'HIRE_GNOME' },
      { type: 'HIRE_GNOME' },
      { type: 'HIRE_GNOME' },
      { type: 'HIRE_GNOME' }
    );
    // One Gnome Hut houses 4.
    expect(s.population).toBe(4);
    expect(lastLog(s)).toMatch(/No room/);
  });

  test('ASSIGN_JOB moves gnomes between unemployed and jobs', () => {
    let s = makeState({ upgrades: ['gnomeVillage'], population: 2 });
    s = run(s, { type: 'ASSIGN_JOB', job: 'composter', delta: 1 });
    s = run(s, { type: 'ASSIGN_JOB', job: 'composter', delta: 1 });
    s = run(s, { type: 'ASSIGN_JOB', job: 'composter', delta: 1 });
    expect(s.jobs.composter).toBe(2);
    expect(lastLog(s)).toMatch(/No unemployed/);
    s = run(s, { type: 'ASSIGN_JOB', job: 'composter', delta: -1 });
    expect(s.jobs.composter).toBe(1);
  });

  test("can't unassign below zero", () => {
    const s = makeState({ upgrades: ['gnomeVillage'], population: 1 });
    expect(run(s, { type: 'ASSIGN_JOB', job: 'gardener', delta: -1 })).toBe(s);
  });

  test('specialists need building slots', () => {
    let s = makeState({
      upgrades: ['gnomeVillage', 'geodeSifting'],
      population: 5,
      buildings: { gemWorkshop: 1 },
    });
    for (let i = 0; i < 3; i++) {
      s = run(s, { type: 'ASSIGN_JOB', job: 'gemCutter', delta: 1 });
    }
    expect(s.jobs.gemCutter).toBe(2);
    expect(lastLog(s)).toMatch(/Amber Workshop slot is full/);
  });

  test('specialist jobs are hidden until their building exists', () => {
    const s = makeState({
      upgrades: ['gnomeVillage', 'geodeSifting'],
      population: 1,
    });
    expect(run(s, { type: 'ASSIGN_JOB', job: 'gemCutter', delta: 1 })).toBe(s);
  });
});

describe('BUILD', () => {
  test('spends a multi-resource cost; storage keeps its price', () => {
    let s = makeState({
      resources: { crystalis: 1000, fertilizer: 500 },
      plots: { cabbage: { unlocked: true } },
    });
    s = run(s, { type: 'BUILD', building: 'compostBin' });
    expect(s.buildings.compostBin).toBe(1);
    expect(s.resources).toMatchObject({ crystalis: 850, fertilizer: 400 });
    expect(buildingCost(s, 'compostBin')).toEqual({
      crystalis: 150,
      fertilizer: 100,
    });
  });

  test('builds several at once, stopping when you run short', () => {
    let s = makeState({
      resources: { crystalis: 1000, fertilizer: 350 },
      plots: { cabbage: { unlocked: true } },
    });
    s = run(s, { type: 'BUILD', building: 'compostBin', count: 10 });
    expect(s.buildings.compostBin).toBe(3);
    expect(s.resources).toMatchObject({ crystalis: 550, fertilizer: 50 });
    s = run(s, { type: 'BUILD', building: 'compostBin', count: Infinity });
    expect(s.buildings.compostBin).toBe(3);
  });

  test("locked buildings can't be built", () => {
    const s = makeState({ resources: { crystalis: 5000 } });
    expect(run(s, { type: 'BUILD', building: 'gemWorkshop' })).toBe(s);
  });
});

describe('BUY_UPGRADE', () => {
  test('buys once, needs its prerequisites', () => {
    let s = makeState({
      resources: { crystalis: 5000, mushrooms: 100 },
      plots: { cabbage: { unlocked: true } },
    });
    s = run(s, { type: 'BUY_UPGRADE', upgrade: 'ironPickaxes' });
    expect(s.upgrades).toEqual([]);
    s = run(s, { type: 'BUY_UPGRADE', upgrade: 'gnomeVillage' });
    s = run(s, { type: 'BUY_UPGRADE', upgrade: 'gnomeVillage' });
    expect(s.upgrades).toEqual(['gnomeVillage']);
    expect(s.resources.crystalis).toBe(4500);
  });

  test('Gnome Village needs a plot first', () => {
    const s = makeState({ resources: { crystalis: 5000 } });
    expect(run(s, { type: 'BUY_UPGRADE', upgrade: 'gnomeVillage' })).toBe(s);
  });
});

describe('normalizeJobs', () => {
  test('returns gnomes over building capacity to unemployed', () => {
    const s = normalizeJobs(
      makeState({
        population: 4,
        jobs: { potter: 4 },
        buildings: { potteryKiln: 1 },
      })
    );
    expect(s.jobs.potter).toBe(2);
  });

  test('never employs more gnomes than exist', () => {
    const s = normalizeJobs(
      makeState({ population: 3, jobs: { composter: 2, waterCarrier: 2 } })
    );
    expect(s.jobs.composter + s.jobs.waterCarrier).toBe(3);
  });

  test('LOAD normalizes too', () => {
    const loaded = makeState({ population: 1, jobs: { gardener: 5 } });
    expect(
      gameReducer(makeState(), { type: 'LOAD', state: loaded }).jobs.gardener
    ).toBe(1);
  });
});

test('achievements are awarded by actions', () => {
  const s = run(
    makeState({
      resources: { fertilizer: 100 },
      plots: { cabbage: { unlocked: true, seeds: 1 } },
    }),
    { type: 'PLANT', plot: 'cabbage' }
  );
  expect(s.achievements).toContain('firstSprout');
  expect(lastLog(s)).toBe('Achievement: First Sprout');
});

test('settings, saving and reset actions', () => {
  let s = makeState({ resources: { crystalis: 5 } });
  s = run(s, { type: 'SET_NUMBER_FORMAT', value: 'full' });
  expect(s.settings.numberFormat).toBe('full');
  expect(s.settings.textSize).toBe('compact');
  s = run(s, { type: 'SET_TEXT_SIZE', value: 'large' });
  expect(s.settings.textSize).toBe('large');
  s = run(s, { type: 'MARK_SAVED', at: 123 });
  expect(s.lastSaved).toBe(123);
  s = run(s, { type: 'CHEAT', resource: 'water', amount: 10 });
  expect(s.resources.water).toBe(20);
  s = {
    ...s,
    offlineSummary: { seconds: 1, gained: {}, butterfliesHatched: 0 },
  };
  expect(run(s, { type: 'DISMISS_OFFLINE' }).offlineSummary).toBeNull();
  expect(run(s, { type: 'RESET', seed: 3 }).resources.crystalis).toBe(0);
});
