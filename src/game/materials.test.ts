// Phase 4: raw by-products, specialist buildings and refining.
import { UpgradeId } from './config';
import { gameReducer } from './reducer';
import {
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
  });

describe('raw drops', () => {
  test('nothing drops before the discovery upgrade', () => {
    const s = advanceBy(miners(), 60, noEvents);
    expect(s.resources.geodes).toBe(0);
    expect(discoveredMaterials(s)).toEqual([]);
  });

  test('after discovery, drops match production × 5%', () => {
    const s0 = miners(['geodeSifting']);
    const perSec = jobRawDrop(s0, 'crystalMiner');
    // happiness 60 → 0.95× ; 10 miners × 0.5/s × 0.95 × 0.05
    expect(perSec).toBeCloseTo(10 * 0.5 * 0.95 * 0.05);
    expect(advanceBy(s0, 100, noEvents).resources.geodes).toBeCloseTo(
      perSec * 100
    );
    expect(discoveredMaterials(s0)).toEqual(['geodes', 'prisms']);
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
    upgrades: ['gnomeVillage', 'geodeSifting'],
    population: 4,
    plots: { cabbage: { unlocked: true } },
  });

  test('the workshop appears only after its discovery', () => {
    expect(
      availableBuildings(makeState({ upgrades: ['gnomeVillage'] }))
    ).not.toContain('gemWorkshop');
    expect(availableBuildings(discovered)).toContain('gemWorkshop');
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
    // 2 cutters × 0.1/s × 0.95 happiness × 10s = 1.9 geodes used
    expect(50 - s.resources.geodes).toBeCloseTo(1.9);
    expect(s.resources.prisms).toBeCloseTo(0.95);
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

  test('Material Sheds multiply raw and refined caps ×1.5 each', () => {
    const s = makeState({ buildings: { materialShed: 2 } });
    expect(resourceCap(s, 'geodes')).toBe(200 * 1.5 ** 2);
    expect(resourceCap(s, 'prisms')).toBe(100 * 1.5 ** 2);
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
