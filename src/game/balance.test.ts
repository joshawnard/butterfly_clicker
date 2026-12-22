// Material, storage and planting balance: things that should stay a
// choice all game rather than a one-off purchase.
import {
  BASE_UPGRADE_IDS,
  BUILDINGS,
  BUILDING_IDS,
  GROWTH,
  PLANT_GROWTH,
  PLOTS,
  PLOT_IDS,
  MATERIAL_PAIRS,
  RESOURCES,
  TIER_CURVE,
  TIERED_LINES,
  TIERED_UPGRADE_IDS,
  TIER_LEVELS,
  ResourceId,
  UPGRADES,
  UpgradeId,
} from './config';
import { gameReducer } from './reducer';
import {
  availableBuildings,
  availableUpgrades,
  buildingCost,
  hireCost,
  modifier,
  plantCost,
  buildingProduction,
  caterpillarCap,
  jobRawDrop,
  refinerBoost,
  plantWaterUse,
  plotWaterUse,
  resourceRates,
  resourceCap,
  upgradeGroup,
  waterPerPlant,
} from './selectors';
import { makeState } from './state';
import { advanceBy } from './tick';

const unlocked = (n: number) =>
  Object.fromEntries(
    Object.keys(PLOTS)
      .slice(0, n)
      .map((id) => [id, { unlocked: true }])
  );

describe('raw goods are a currency too', () => {
  const RAW: ResourceId[] = MATERIAL_PAIRS.map((p) => p.raw);
  const REFINED: ResourceId[] = MATERIAL_PAIRS.map((p) => p.refined);
  const goodsOf = (id: keyof typeof UPGRADES) =>
    Object.keys(UPGRADES[id].cost) as ResourceId[];

  test('tools and techniques cost raw goods, not refined ones', () => {
    const work = [
      'ironPickaxes2',
      'crystalDrills3',
      'sturdyBuckets4',
      'facetingWheel',
      'compostSieve',
      'glazedKiln',
      'crystalPickaxes',
      'loamMulch',
      'seedlingPots',
      'cabbage.waystation',
      'chickenOfTheWoods',
      'lionsMane',
    ] as const;
    for (const id of work) {
      const upgrade =
        id === 'chickenOfTheWoods' || id === 'lionsMane'
          ? (`mushroom.${id}` as const)
          : id;
      expect(goodsOf(upgrade).some((r) => RAW.includes(r))).toBe(true);
      expect(goodsOf(upgrade).some((r) => REFINED.includes(r))).toBe(false);
    }
  });

  test('garden upgrades still cost refined goods', () => {
    for (const id of [
      'prismLanterns',
      'gemLinedVault',
      'raisedBeds',
      'puddlingDishes',
      'clayIrrigation',
      'gardenPaths2',
      'cabbage.citizenScience',
    ] as const) {
      expect(goodsOf(id).some((r) => REFINED.includes(r))).toBe(true);
    }
  });

  test('raw costs take no bigger share of storage than refined ones', () => {
    for (const { level } of TIER_LEVELS) {
      const share = (kinds: ResourceId[]) =>
        Math.max(
          ...TIERED_LINES.flatMap(({ base }) =>
            Object.entries(UPGRADES[`${base}${level}`].cost)
              .filter(([r]) => kinds.includes(r as ResourceId))
              .map(([r, n]) => n / RESOURCES[r as ResourceId].baseCap)
          )
        );
      expect(share(RAW)).toBeLessThanOrEqual(share(REFINED));
    }
  });

  test("plenty of refined goods can't buy an upgrade priced in raw ones", () => {
    const s = makeState({
      plots: unlocked(3),
      upgrades: ['gnomeVillage', 'wormFarming'],
      resources: { crystalis: 1e6, richLoam: 100, wormCastings: 10 },
    });
    const after = gameReducer(s, { type: 'BUY_UPGRADE', upgrade: 'loamMulch' });
    expect(after.upgrades).not.toContain('loamMulch');
    const rich = { ...s, resources: { ...s.resources, wormCastings: 60 } };
    const bought = gameReducer(rich, {
      type: 'BUY_UPGRADE',
      upgrade: 'loamMulch',
    });
    expect(bought.upgrades).toContain('loamMulch');
    expect(bought.resources.wormCastings).toBe(0);
  });
});

describe('tiered village upgrades', () => {
  test('every line has levels II–IV', () => {
    expect(TIERED_UPGRADE_IDS).toHaveLength(TIERED_LINES.length * 3);
    expect(UPGRADES.prismLanterns2.label).toBe('Amber Lanterns II');
    expect(UPGRADES.prismLanterns4.label).toBe('Amber Lanterns IV');
  });

  test('each level repeats the effect for far more goods', () => {
    const [two, three, four] = [2, 3, 4].map(
      (l) => UPGRADES[`compostSieve${l as 2 | 3 | 4}`]
    );
    expect(two.effects).toEqual(UPGRADES.compostSieve.effects);
    expect(two.cost.wormCastings).toBe(25 * TIER_LEVELS[0].goodsMult);
    expect(three.cost.wormCastings).toBe(two.cost.wormCastings! * 4);
    expect(four.cost.wormCastings).toBe(three.cost.wormCastings! * 4);
    expect(four.cost.crystalis).toBeGreaterThan(three.cost.crystalis!);
    expect(upgradeGroup('compostSieve3')).toBe('wormCastings');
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

  test('gnomes start at 500 Nectar each', () => {
    expect(hireCost(makeState()).crystalis).toBe(500);
    expect(hireCost(makeState({ population: 10 })).crystalis).toBe(
      Math.ceil(500 * 1.15 ** 10)
    );
  });
});

describe('storage and housing', () => {
  test('each storage building adds a flat amount at a fixed price', () => {
    const one = makeState({ buildings: { compostBin: 1 } });
    expect(resourceCap(one, 'fertilizer')).toBe(1_000);
    const ten = makeState({ buildings: { compostBin: 10 } });
    expect(resourceCap(ten, 'fertilizer')).toBe(5_500);
    expect(buildingCost(ten, 'compostBin')).toEqual(
      buildingCost(makeState(), 'compostBin')
    );
  });

  test('storage is always paid partly in what it stores', () => {
    const storage = BUILDING_IDS.filter(
      (b) => BUILDINGS[b].category === 'storage'
    );
    for (const b of storage) {
      const stored = Object.keys(BUILDINGS[b].storage!);
      const cost = Object.keys(BUILDINGS[b].baseCost);
      expect(stored.some((r) => cost.includes(r))).toBe(true);
      expect(BUILDINGS[b].costGrowth).toBe(1);
    }
  });

  test('bigger storage holds more for each unit of what it costs', () => {
    const perUnit = (b: 'compostBin' | 'leafSilo') =>
      BUILDINGS[b].baseCost.fertilizer! / BUILDINGS[b].storage!.fertilizer!;
    expect(perUnit('leafSilo')).toBeLessThan(perUnit('compostBin'));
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
      geodes: 30,
      wormCastings: 30,
      clay: 30,
    });
  });

  test('the Leaf-Litter Silo stores more fertilizer for Rich Loam', () => {
    const s = makeState({
      upgrades: ['wormFarming'],
      resources: { crystalis: 5000, fertilizer: 500, richLoam: 50 },
      plots: unlocked(1),
    });
    const after = gameReducer(s, { type: 'BUILD', building: 'leafSilo' });
    expect(after.buildings.leafSilo).toBe(1);
    expect(after.resources.richLoam).toBe(40);
    expect(resourceCap(after, 'fertilizer')).toBe(5_500);
  });
});

describe('planting', () => {
  test('each plant in a plot needs ×PLANT_GROWTH more fertilizer', () => {
    const s = makeState({ plots: { fennel: { unlocked: true, plants: 10 } } });
    expect(plantCost(s, 'fennel').fertilizer).toBe(
      Math.ceil(PLOTS.fennel.plantFertilizerBase * PLANT_GROWTH ** 10)
    );
  });

  test('a 70th plant in an old plot is within reach of a late village', () => {
    const s = makeState({ plots: { cabbage: { unlocked: true, plants: 69 } } });
    const { fertilizer, water } = plantCost(s, 'cabbage');
    // A late village makes a few hundred of each a second.
    expect(fertilizer).toBeLessThan(300_000);
    expect(water).toBeLessThan(125_000);
  });

  test('seeds take a smaller share of the price for the last species', () => {
    const share = (id: (typeof PLOT_IDS)[number]) =>
      PLOTS[id].seedCost / PLOTS[id].unlockCost;
    expect(share(PLOT_IDS[11])).toBeCloseTo(0.2, 1);
    expect(share(PLOT_IDS[19])).toBeCloseTo(TIER_CURVE.lateSeedShare, 2);
    for (let i = 1; i < PLOT_IDS.length; i++) {
      expect(PLOTS[PLOT_IDS[i]].seedCost).toBeGreaterThan(
        PLOTS[PLOT_IDS[i - 1]].seedCost
      );
    }
  });

  test('rarer species start dearer', () => {
    expect(PLOTS.nickerbean.plantFertilizerBase).toBeGreaterThan(
      PLOTS.cabbage.plantFertilizerBase * 1000
    );
  });
});

describe('rarer plants drink more water', () => {
  test('each species drinks ×1.15 what the one before does', () => {
    const s = makeState();
    expect(waterPerPlant(s, 'cabbage')).toBeCloseTo(GROWTH.plantWaterUse);
    PLOT_IDS.slice(1).forEach((id, i) => {
      expect(waterPerPlant(s, id) / waterPerPlant(s, PLOT_IDS[i])).toBeCloseTo(
        TIER_CURVE.waterGrowth
      );
    });
    // The 20th species' plants drink about 14× the first's.
    expect(PLOTS.nickerbean.waterMult).toBeCloseTo(1.15 ** 19);
  });

  test('a plot drinks plants × its rate; the garden adds them up', () => {
    const s = makeState({
      plots: {
        cabbage: { unlocked: true, plants: 10 },
        milkweed: { unlocked: true, plants: 2 },
      },
    });
    expect(plotWaterUse(s, 'cabbage')).toBeCloseTo(10 * 0.08);
    expect(plotWaterUse(s, 'milkweed')).toBeCloseTo(2 * 0.08 * 1.15 ** 8);
    expect(plantWaterUse(s)).toBeCloseTo(
      plotWaterUse(s, 'cabbage') + plotWaterUse(s, 'milkweed')
    );
  });

  test("Clay Irrigation still cuts every plant's water", () => {
    const s = makeState({ upgrades: ['clayIrrigation'] });
    expect(waterPerPlant(s, 'fennel')).toBeCloseTo(
      GROWTH.plantWaterUse * PLOTS.fennel.waterMult * 0.7
    );
  });
});

describe('late-game water relief', () => {
  test('Clay Irrigation II–IV each cut another 10%', () => {
    const levels = [
      'clayIrrigation',
      'clayIrrigation2',
      'clayIrrigation3',
      'clayIrrigation4',
    ] as const;
    let expected = GROWTH.plantWaterUse * 0.7;
    for (let i = 0; i < levels.length; i++) {
      const s = makeState({ upgrades: levels.slice(0, i + 1) });
      expect(waterPerPlant(s, 'cabbage')).toBeCloseTo(expected);
      expected *= 0.9;
    }
    expect(UPGRADES.clayIrrigation3.description).toBe(
      'Plants use another 10% less water.'
    );
    expect(UPGRADES.clayIrrigation4.cost.clayPots).toBe(30 * 64);
    expect(UPGRADES.clayIrrigation4.requires).toEqual({
      upgrades: ['clayIrrigation3'],
      plotsUnlocked: 15,
    });
  });

  test('Spring Wells make water with no gnomes', () => {
    const s = makeState({
      buildings: { springWell: 3 },
      resources: { water: 0 },
    });
    expect(buildingProduction(s, 'water')).toBe(3);
    expect(resourceRates(s).water).toBe(3);
    expect(advanceBy(s, 10, { events: false }).resources.water).toBeCloseTo(30);
  });

  test('each well upgrade doubles what Spring Wells draw', () => {
    const wells = (...upgrades: UpgradeId[]) =>
      buildingProduction(
        makeState({ upgrades, buildings: { springWell: 10 } }),
        'water'
      );
    expect(wells('deepWells')).toBe(20);
    expect(wells('deepWells', 'artesianWells', 'hiddenAquifer')).toBe(80);
  });

  test('wells open with the Iconic band and cost more Terra Cotta Pots each', () => {
    expect(BUILDINGS.springWell.requires).toEqual({ plotsUnlocked: 9 });
    const fewer = buildingCost(makeState(), 'springWell');
    const more = buildingCost(
      makeState({ buildings: { springWell: 10 } }),
      'springWell'
    );
    expect(more.clayPots! / fewer.clayPots!).toBeCloseTo(1.3 ** 10, 0);
  });
});

describe('caterpillars settle below the cap', () => {
  const plot = (patch: Parameters<typeof makeState>[0] = {}) =>
    advanceBy(
      makeState({
        resources: { water: 500 },
        plots: { cabbage: { unlocked: true, plants: 10 } },
        ...patch,
      }),
      300,
      { events: false }
    );

  test('a plot fills to about two-thirds, where spawning meets hatching', () => {
    const s = plot();
    const full = s.plots.cabbage.caterpillars / caterpillarCap(s, 'cabbage');
    expect(full).toBeGreaterThan(0.55);
    expect(full).toBeLessThan(0.8);
  });

  test('spawning bonuses now raise output', () => {
    const plain = plot();
    const tended = plot({ upgrades: ['hostPlantNursery'] });
    expect(tended.stats.butterfliesHatched).toBeGreaterThan(
      plain.stats.butterfliesHatched * 1.1
    );
  });
});

describe('refining bonuses lift the raw goods they use', () => {
  test('Soil Mixer bonuses find Worm Castings faster too', () => {
    const base = makeState({
      upgrades: ['gnomeVillage', 'wormFarming'],
      population: 10,
      jobs: { composter: 10 },
    });
    const blessed = makeState({
      upgrades: ['gnomeVillage', 'wormFarming'],
      population: 10,
      jobs: { composter: 10 },
      devotion: { deity: 'earth' },
    });
    expect(refinerBoost(base, 'wormCastings')).toBe(1);
    // Old Mother Loam: Soil Mixers +25%, and Composters +50% on top.
    expect(refinerBoost(blessed, 'wormCastings')).toBeCloseTo(1.25);
    expect(jobRawDrop(blessed, 'composter')).toBeCloseTo(
      jobRawDrop(base, 'composter') * 1.5 * 1.25
    );
    expect(refinerBoost(blessed, 'geodes')).toBe(1);
  });
});
