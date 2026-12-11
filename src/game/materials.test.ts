// Phase 4: raw by-products, specialist buildings and refining.
import { UPGRADES, UpgradeId } from './config';
import { gameReducer } from './reducer';
import {
  availableUpgrades,
  availableBuildings,
  availableJobs,
  canAfford,
  discoveredMaterials,
  jobRawDrop,
  jobSlots,
  resourceCap,
  resourceRates,
} from './selectors';
import { makeState } from './state';
import { advanceBy } from './tick';

const noEvents = { events: false };

const miners = (upgrades: UpgradeId[] = []) =>
  makeState({
    upgrades: ['gnomeVillage', ...upgrades],
    population: 10,
    jobs: { crystalMiner: 10 },
    // Enough food for the tests' runs, so nobody is hungry.
    resources: { mushrooms: 200 },
  });

describe('raw drops', () => {
  test('raw goods show from the start, but gnomes need the discovery', () => {
    const s = advanceBy(miners(), 60, noEvents);
    expect(s.resources.geodes).toBe(0);
    expect(discoveredMaterials(s)).toEqual(['geodes', 'wormCastings', 'clay']);
  });

  test('gathering by hand sometimes turns up a raw good, from the first click', () => {
    let s = makeState({}, 1);
    for (let i = 0; i < 1000; i++) {
      s = gameReducer(s, { type: 'MINE', resource: 'crystalis' });
    }
    // 2% of 1000 clicks, give or take.
    expect(s.resources.geodes).toBeGreaterThan(5);
    expect(s.resources.geodes).toBeLessThan(40);
    expect(s.resources.wormCastings).toBe(0);
    expect(s.lastFind).toMatchObject({ from: 'crystalis', resource: 'geodes' });
  });

  test('each mine button finds its own raw good', () => {
    let s = makeState({}, 3);
    for (let i = 0; i < 500; i++) {
      s = gameReducer(s, { type: 'MINE', resource: 'water' });
    }
    expect(s.resources.clay).toBeGreaterThan(0);
    expect(s.resources.geodes).toBe(0);
  });

  test('after discovery, drops match production × 15%', () => {
    const s0 = miners(['geodeSifting']);
    const perSec = jobRawDrop(s0, 'crystalMiner');
    // happiness 60 → 0.95× ; 10 miners × 0.5/s × 0.95 × 0.15
    expect(perSec).toBeCloseTo(10 * 0.5 * 0.95 * 0.15);
    expect(advanceBy(s0, 100, noEvents).resources.geodes).toBeCloseTo(
      perSec * 100
    );
    // Amber only show once Amber Polishing is learned.
    expect(discoveredMaterials(s0)).not.toContain('prisms');
  });

  test('each base job has its own by-product', () => {
    const s = makeState({
      upgrades: ['gnomeVillage', 'wormFarming', 'riverbankDigging'],
      population: 2,
      jobs: { composter: 1, waterCarrier: 1 },
    });
    const rates = resourceRates(s);
    expect(rates.wormCastings).toBeGreaterThan(0);
    expect(rates.clay).toBeGreaterThan(0);
    expect(rates.geodes).toBe(0);
  });
});

describe('specialist buildings', () => {
  const discovered = makeState({
    resources: { crystalis: 5000, water: 500, geodes: 50 },
    upgrades: ['gnomeVillage', 'geodeSifting', 'gemCutting'],
    population: 4,
    plots: { cabbage: { unlocked: true } },
  });

  test('each workshop needs its own craft upgrade', () => {
    const village = makeState({ upgrades: ['gnomeVillage'] });
    expect(availableBuildings(village)).not.toContain('gemWorkshop');
    expect(availableUpgrades(village)).toEqual(
      expect.arrayContaining(['gemCutting', 'soilMixing', 'pottery'])
    );
    expect(availableUpgrades(makeState())).not.toContain('gemCutting');
    expect(availableBuildings(discovered)).toContain('gemWorkshop');
    expect(UPGRADES.gemCutting.cost.geodes).toBeGreaterThan(0);
    // Learning the craft reveals what the workshop makes.
    expect(discoveredMaterials(discovered)).toContain('prisms');
    expect(discoveredMaterials(discovered)).not.toContain('richLoam');
  });

  test('each workshop adds 2 slots; the role appears with the first one', () => {
    expect(availableJobs(discovered)).not.toContain('gemCutter');
    let s = gameReducer(discovered, { type: 'BUILD', building: 'gemWorkshop' });
    expect(availableJobs(s)).toContain('gemCutter');
    expect(jobSlots(s, 'gemCutter')).toBe(2);
    s = gameReducer(s, { type: 'BUILD', building: 'gemWorkshop' });
    expect(jobSlots(s, 'gemCutter')).toBe(4);
  });

  test('nothing is refined without assigned gnomes', () => {
    const s = advanceBy(
      { ...discovered, buildings: { ...discovered.buildings, gemWorkshop: 1 } },
      60,
      noEvents
    );
    expect(s.resources.prisms).toBe(0);
    expect(s.resources.geodes).toBe(50);
  });

  test('assigned gem cutters turn geodes into prisms 2:1', () => {
    const staffed = makeState({
      resources: { geodes: 50 },
      upgrades: ['gnomeVillage', 'geodeSifting'],
      population: 2,
      jobs: { gemCutter: 2 },
      buildings: { gemWorkshop: 1 },
    });
    const s = advanceBy(staffed, 10, noEvents);
    // 2 cutters × 0.2/s × 0.95 happiness × 10s = 3.8 geodes used
    expect(50 - s.resources.geodes).toBeCloseTo(3.8);
    expect(s.resources.prisms).toBeCloseTo(1.9);
  });

  test('refining never makes raw stock negative', () => {
    const s = advanceBy(
      makeState({
        resources: { clay: 0.3 },
        upgrades: ['gnomeVillage', 'riverbankDigging', 'glazedKiln'],
        population: 2,
        jobs: { potter: 2 },
        buildings: { potteryKiln: 1 },
      }),
      60,
      noEvents
    );
    expect(s.resources.clay).toBe(0);
    expect(s.resources.clayPots).toBeCloseTo(0.15);
  });

  test('refining stops at the refined cap', () => {
    const s = advanceBy(
      makeState({
        resources: { wormCastings: 100, richLoam: 99.99 },
        upgrades: ['gnomeVillage', 'wormFarming'],
        population: 2,
        jobs: { soilMixer: 2 },
        buildings: { pottingShed: 1 },
      }),
      60,
      noEvents
    );
    expect(s.resources.richLoam).toBeCloseTo(resourceCap(s, 'richLoam'));
    expect(s.resources.wormCastings).toBeCloseTo(100 - 0.02);
  });

  test('building upgrades speed up their workers', () => {
    const base = makeState({
      upgrades: ['gnomeVillage', 'riverbankDigging'],
      population: 2,
      jobs: { potter: 2 },
      buildings: { potteryKiln: 1 },
    });
    const glazed = {
      ...base,
      upgrades: [...base.upgrades, 'glazedKiln' as const],
    };
    expect(resourceRates(glazed).clayPots).toBeCloseTo(
      resourceRates(base).clayPots * 2
    );
  });

  test('Material Sheds multiply raw and refined caps ×1.2 each', () => {
    const s = makeState({ buildings: { materialShed: 2 } });
    expect(resourceCap(s, 'geodes')).toBeCloseTo(200 * 1.2 ** 2);
    expect(resourceCap(s, 'prisms')).toBeCloseTo(100 * 1.2 ** 2);
  });
});

test('multi-resource costs need every resource', () => {
  const s = makeState({
    resources: { crystalis: 10_000, clayPots: 9, richLoam: 50 },
  });
  expect(canAfford(s, { crystalis: 600, clayPots: 10, richLoam: 10 })).toBe(
    false
  );
  expect(canAfford(s, { crystalis: 600, clayPots: 9, richLoam: 10 })).toBe(
    true
  );
});
