// Material, storage and planting balance: things that should stay a
// choice all game rather than a one-off purchase.
import {
  BASE_UPGRADE_IDS,
  BUILDINGS,
  PLANT_GROWTH,
  PLOTS,
  TIERED_LINES,
  TIERED_UPGRADE_IDS,
  TIER_LEVELS,
  ResourceId,
  UPGRADES,
} from './config';
import { gameReducer } from './reducer';
import {
  availableBuildings,
  availableUpgrades,
  buildingCost,
  hireCost,
  modifier,
  plantCost,
  resourceCap,
  upgradeGroup,
} from './selectors';
import { makeState } from './state';

const unlocked = (n: number) =>
  Object.fromEntries(
    Object.keys(PLOTS)
      .slice(0, n)
      .map((id) => [id, { unlocked: true }])
  );

describe('tiered village upgrades', () => {
  test('every line has levels II–IV', () => {
    expect(TIERED_UPGRADE_IDS).toHaveLength(TIERED_LINES.length * 3);
    expect(UPGRADES.prismLanterns2.label).toBe('Prism Lanterns II');
    expect(UPGRADES.prismLanterns4.label).toBe('Prism Lanterns IV');
  });

  test('each level repeats the effect for far more refined goods', () => {
    const [two, three, four] = [2, 3, 4].map(
      (l) => UPGRADES[`compostSieve${l as 2 | 3 | 4}`]
    );
    expect(two.effects).toEqual(UPGRADES.compostSieve.effects);
    expect(two.cost.richLoam).toBe(15 * TIER_LEVELS[0].goodsMult);
    expect(three.cost.richLoam).toBe(two.cost.richLoam! * 4);
    expect(four.cost.richLoam).toBe(three.cost.richLoam! * 4);
    expect(four.cost.crystalis).toBeGreaterThan(three.cost.crystalis!);
    expect(upgradeGroup('compostSieve3')).toBe('richLoam');
  });

  test('a level appears after the one before it, once enough plots are open', () => {
    const early = makeState({
      upgrades: ['prismLanterns'],
      plots: unlocked(6),
    });
    expect(availableUpgrades(early)).not.toContain('prismLanterns2');
    const later = makeState({
      upgrades: ['prismLanterns'],
      plots: unlocked(7),
    });
    expect(availableUpgrades(later)).toContain('prismLanterns2');
    expect(availableUpgrades(later)).not.toContain('prismLanterns3');
  });

  test('owning several levels stacks', () => {
    const s = makeState({
      upgrades: ['loamMulch', 'loamMulch2', 'loamMulch3'],
    });
    expect(modifier(s, 'plantFertilizerCost').mult).toBeCloseTo(0.75 ** 3);
  });
});

describe('village upgrade prices', () => {
  test('lasting boosts cost at least a tier-4 species', () => {
    const floor = PLOTS.nettle.unlockCost;
    const cheap = BASE_UPGRADE_IDS.filter(
      (id) =>
        id !== 'sturdyGloves' &&
        UPGRADES[id].effects.length > 0 &&
        (UPGRADES[id].cost.crystalis ?? 0) < floor
    );
    expect(cheap).toEqual([]);
  });

  test('gnomes start at 500 Crystalis each', () => {
    expect(hireCost(makeState()).crystalis).toBe(500);
    expect(hireCost(makeState({ population: 10 })).crystalis).toBe(
      Math.ceil(500 * 1.15 ** 10)
    );
  });
});

describe('storage and housing', () => {
  test('each storage building adds a small step and costs ×1.3 more', () => {
    const one = makeState({ buildings: { compostBin: 1 } });
    expect(resourceCap(one, 'fertilizer')).toBeCloseTo(500 * 1.2);
    const ten = makeState({ buildings: { compostBin: 10 } });
    expect(resourceCap(ten, 'fertilizer')).toBeCloseTo(500 * 1.2 ** 10);
    expect(buildingCost(ten, 'compostBin').fertilizer).toBe(
      Math.ceil(100 * 1.3 ** 10)
    );
  });

  test('price grows faster than capacity, so storage stays a cost', () => {
    const s = makeState({ buildings: { compostBin: 20 } });
    const cost = buildingCost(s, 'compostBin').fertilizer!;
    expect(cost / resourceCap(s, 'fertilizer')).toBeGreaterThan(100 / 500);
  });

  const HOMES = [
    'leafTent',
    'gnomeHut',
    'toadstoolCottage',
    'burrowHouse',
  ] as const;

  test('bigger homes house more gnomes', () => {
    const sizes = HOMES.map((h) => BUILDINGS[h].housing!);
    expect([...sizes].sort((a, b) => a - b)).toEqual(sizes);
  });

  test.each([0, 1, 5, 10, 25])(
    'with %i of each built, bigger homes cost less per gnome',
    (owned) => {
      const s = makeState({
        buildings: Object.fromEntries(HOMES.map((h) => [h, owned])),
      });
      const perGnome = (h: (typeof HOMES)[number], r: ResourceId) =>
        (buildingCost(s, h)[r] ?? 0) / BUILDINGS[h].housing!;
      for (let i = 1; i < HOMES.length; i++) {
        expect(perGnome(HOMES[i], 'crystalis')).toBeLessThan(
          perGnome(HOMES[i - 1], 'crystalis')
        );
      }
      // Burrows need fewer refined goods per gnome than cottages, too.
      const refined = (h: (typeof HOMES)[number]) =>
        (['prisms', 'richLoam', 'clayPots'] as ResourceId[]).reduce(
          (sum, r) => sum + perGnome(h, r),
          0
        );
      expect(refined('burrowHouse')).toBeLessThan(refined('toadstoolCottage'));
    }
  );

  test('four Leaf Tents cost more than the Gnome Hut that houses half as many', () => {
    let tents = 0;
    let s = makeState();
    for (let i = 0; i < 4; i++) {
      tents += buildingCost(s, 'leafTent').crystalis!;
      s = { ...s, buildings: { ...s.buildings, leafTent: i + 1 } };
    }
    expect(tents).toBeGreaterThan(2 * buildingCost(s, 'gnomeHut').crystalis!);
  });

  test('Material Sheds need raw goods, so they wait for the village', () => {
    const early = makeState({ plots: unlocked(5) });
    expect(availableBuildings(early)).not.toContain('materialShed');
    const village = makeState({
      plots: unlocked(5),
      upgrades: ['geodeSifting', 'wormFarming', 'riverbankDigging'],
    });
    expect(availableBuildings(village)).toContain('materialShed');
    expect(buildingCost(village, 'materialShed')).toMatchObject({
      geodes: 15,
      wormCastings: 15,
      clay: 15,
    });
  });

  test('the Leaf-Litter Silo stores more fertilizer for Rich Loam', () => {
    const s = makeState({
      upgrades: ['wormFarming'],
      resources: { crystalis: 5000, richLoam: 50 },
      plots: unlocked(1),
    });
    const after = gameReducer(s, { type: 'BUILD', building: 'leafSilo' });
    expect(after.buildings.leafSilo).toBe(1);
    expect(after.resources.richLoam).toBe(40);
    expect(resourceCap(after, 'fertilizer')).toBeCloseTo(500 * 1.25);
  });
});

describe('planting', () => {
  test('each plant in a plot needs ×1.2 more fertilizer', () => {
    const s = makeState({ plots: { fennel: { unlocked: true, plants: 10 } } });
    expect(plantCost(s, 'fennel').fertilizer).toBe(
      Math.ceil(PLOTS.fennel.plantFertilizerBase * PLANT_GROWTH ** 10)
    );
  });

  test('rarer species start dearer', () => {
    expect(PLOTS.nickerbean.plantFertilizerBase).toBeGreaterThan(
      PLOTS.cabbage.plantFertilizerBase * 1000
    );
  });
});
