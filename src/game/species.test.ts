import {
  BANDS,
  PLOTS,
  PLOT_IDS,
  SPECIES_UPGRADE_IDS,
  SPECIES_UPGRADE_STEPS,
  TIER_CURVE,
  UPGRADES,
  roundPrice,
} from './config';
import { gameReducer } from './reducer';
import {
  availableUpgrades,
  caterpillarSpawnPerPlant,
  hatchRate,
  isPlotPurchasable,
  plotUnlockCost,
  speciesIncome,
  upgradeGroup,
} from './selectors';
import { SPECIES } from './species';
import { makeState } from './state';

describe('the species roster', () => {
  test('20 species in 5 bands of 4, each with a unique host plant', () => {
    expect(SPECIES).toHaveLength(20);
    expect(new Set(PLOT_IDS).size).toBe(20);
    for (const band of BANDS) {
      expect(SPECIES.filter((s) => s.band === band.id)).toHaveLength(4);
    }
  });

  test('every species has its field guide text', () => {
    for (const s of SPECIES) {
      expect(s.scientific).toMatch(/^[A-Z][a-z]+ [a-z]+/);
      expect(s.fact.length).toBeGreaterThan(20);
      expect(s.status).toBeTruthy();
    }
  });

  test('each tier costs and earns more, and prices outpace income', () => {
    for (let i = 1; i < PLOT_IDS.length; i++) {
      const prev = PLOTS[PLOT_IDS[i - 1]];
      const plot = PLOTS[PLOT_IDS[i]];
      const priceRatio = plot.unlockCost / prev.unlockCost;
      const incomeRatio =
        plot.incomePerKaleidoscope / prev.incomePerKaleidoscope;
      // Flat enough that older species still count, steep enough that
      // each new one takes longer to reach.
      expect(priceRatio).toBeGreaterThan(3.8);
      expect(incomeRatio).toBeGreaterThan(1.5);
      expect(incomeRatio).toBeLessThan(3);
      expect(priceRatio).toBeGreaterThan(2 * incomeRatio);
    }
  });

  test('rarer bands spawn and hatch more slowly', () => {
    const s = makeState();
    expect(caterpillarSpawnPerPlant(s, 'cabbage')).toBe(0.2);
    expect(caterpillarSpawnPerPlant(s, 'nickerbean')).toBeCloseTo(0.2 * 0.35);
    expect(hatchRate(s, 'milkweed')).toBeCloseTo(0.03 * 0.6);
  });
});

describe('habitat', () => {
  test('backyard species cost only Crystalis', () => {
    expect(plotUnlockCost('cabbage')).toEqual({ crystalis: 50 });
    expect(PLOTS.nettle.habitatCost).toEqual({});
  });

  test('from the Garden band on, species need refined goods for habitat', () => {
    expect(Object.keys(PLOTS.fennel.habitatCost)).toEqual(['richLoam']);
    expect(Object.keys(PLOTS.spicebush.habitatCost)).toEqual(['richLoam']);
    expect(Object.keys(PLOTS.milkweed.habitatCost).sort()).toEqual([
      'clayPots',
      'richLoam',
    ]);
    expect(Object.keys(PLOTS.turtlehead.habitatCost)).toEqual(['clayPots']);
    expect(Object.keys(PLOTS.coontie.habitatCost)).toEqual(['prisms']);
    expect(Object.keys(PLOTS.lupine.habitatCost).sort()).toEqual([
      'clayPots',
      'richLoam',
    ]);
  });

  test('unlocking needs the previous species and its habitat', () => {
    const base = {
      plots: Object.fromEntries(
        PLOT_IDS.slice(0, 8).map((id) => [id, { unlocked: true }])
      ),
    };
    const s = makeState({ ...base, resources: { crystalis: 1e30 } });
    expect(isPlotPurchasable(s, 'milkweed')).toBe(true);
    expect(isPlotPurchasable(s, 'spicebush')).toBe(false);
    const refused = gameReducer(s, { type: 'UNLOCK_PLOT', plot: 'milkweed' });
    expect(refused.plots.milkweed.unlocked).toBe(false);
    expect(refused.log.at(-1)?.text).toMatch(/Rich Loam/);

    const rich = makeState({
      ...base,
      resources: { crystalis: 1e30, ...PLOTS.milkweed.habitatCost },
    });
    const after = gameReducer(rich, { type: 'UNLOCK_PLOT', plot: 'milkweed' });
    expect(after.plots.milkweed.unlocked).toBe(true);
    expect(after.resources.richLoam).toBe(0);
    expect(after.resources.clayPots).toBe(0);
  });
});

describe('species upgrades', () => {
  test('six per species, grouped together in the store', () => {
    expect(SPECIES_UPGRADE_IDS).toHaveLength(120);
    expect(upgradeGroup('milkweed.hostPatch')).toBe('species');
    expect(upgradeGroup('sturdyGloves')).toBe('crystalis');
  });

  test('they appear at group milestones', () => {
    const one = makeState({ plots: { fennel: { kaleidoscopes: 1 } } });
    expect(availableUpgrades(one)).toContain('fennel.hostPatch');
    expect(availableUpgrades(one)).not.toContain('fennel.nectarBorder');
    const five = makeState({ plots: { fennel: { kaleidoscopes: 5 } } });
    expect(availableUpgrades(five)).toContain('fennel.nectarBorder');
  });

  test('each doubles only its own species', () => {
    const s = makeState({
      plots: {
        cabbage: { unlocked: true, kaleidoscopes: 5 },
        clover: { unlocked: true, kaleidoscopes: 5 },
      },
    });
    const boosted = {
      ...s,
      upgrades: [
        'cabbage.hostPatch',
        'cabbage.nectarBorder',
      ] as typeof s.upgrades,
    };
    expect(speciesIncome(boosted, 'cabbage')).toBeCloseTo(
      speciesIncome(s, 'cabbage') * 4
    );
    expect(speciesIncome(boosted, 'clover')).toBeCloseTo(
      speciesIncome(s, 'clover')
    );
  });

  test('each costs what a species some tiers further on would', () => {
    expect(UPGRADES['clover.hostPatch'].cost.crystalis).toBe(
      roundPrice(PLOTS.clover.unlockCost * TIER_CURVE.unlockGrowth)
    );
    const steps = SPECIES_UPGRADE_STEPS.map(
      ({ step }) => UPGRADES[`lupine.${step}`].cost.crystalis!
    );
    expect([...steps].sort((a, b) => a - b)).toEqual(steps);
  });

  test('the last three steps also need refined goods from the village', () => {
    expect(Object.keys(UPGRADES['cabbage.rearingTent'].cost)).toEqual([
      'crystalis',
    ]);
    expect(UPGRADES['cabbage.waystation'].cost.richLoam).toBeGreaterThan(0);
    expect(UPGRADES['cabbage.citizenScience'].cost.prisms).toBeGreaterThan(0);
    // Habitat Restoration uses the species' own habitat goods.
    expect(UPGRADES['coontie.habitatRestoration'].cost.prisms).toBeGreaterThan(
      UPGRADES['cabbage.citizenScience'].cost.prisms!
    );
    expect(
      UPGRADES['turtlehead.habitatRestoration'].cost.clayPots
    ).toBeGreaterThan(0);
  });
});
