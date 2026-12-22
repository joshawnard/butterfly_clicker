import { gameReducer } from './reducer';
import {
  jobOutputLabel,
  plotAttention,
  plotsNeedingYou,
  releasableGroups,
  releaseCost,
  storageOutlook,
} from './selectors';
import { makeState } from './state';

describe('what needs you', () => {
  test('a plot lists a ready release, a ready chrysalis and a seed to plant', () => {
    const s = makeState({
      resources: { fertilizer: 500 },
      plots: {
        cabbage: {
          unlocked: true,
          butterflies: 100,
          chrysalises: 5,
          readyIn: 0,
          seeds: 1,
        },
        clover: { unlocked: true, butterflies: 1 },
      },
    });
    expect(plotAttention(s, 'cabbage')).toEqual([
      'release',
      'chrysalis',
      'plant',
    ]);
    expect(plotAttention(s, 'clover')).toEqual([]);
    expect(plotAttention(s, 'thistle')).toEqual([]);
    expect(plotsNeedingYou(s)).toBe(1);
  });

  test('a seed you can only plant later is still listed once you can afford it', () => {
    const poor = makeState({
      resources: { fertilizer: 0 },
      plots: { cabbage: { unlocked: true, seeds: 1 } },
    });
    expect(plotAttention(poor, 'cabbage')).toEqual([]);
    // Seeds alone don't count toward the Garden tab badge.
    const rich = makeState({
      resources: { fertilizer: 500 },
      plots: { cabbage: { unlocked: true, seeds: 1 } },
    });
    expect(plotAttention(rich, 'cabbage')).toEqual(['plant']);
    expect(plotsNeedingYou(rich)).toBe(0);
  });
});

describe('Release all', () => {
  test('releases every group each plot can afford, and nothing more', () => {
    const s = makeState({
      plots: {
        cabbage: { unlocked: true, butterflies: 60 },
        clover: { unlocked: true, butterflies: 5 },
      },
    });
    const groups = releasableGroups(s);
    expect(groups).toBeGreaterThan(1);
    const after = gameReducer(s, { type: 'RELEASE_ALL' });
    expect(after.plots.cabbage.kaleidoscopes).toBe(groups);
    expect(after.plots.clover.kaleidoscopes).toBe(0);
    expect(after.plots.cabbage.butterflies).toBeLessThan(
      releaseCost(after, 'cabbage')
    );
    expect(releasableGroups(after)).toBe(0);
  });

  test('with nothing ready it changes nothing', () => {
    const s = makeState({ plots: { cabbage: { unlocked: true } } });
    expect(gameReducer(s, { type: 'RELEASE_ALL' })).toBe(s);
  });

  test('can release just one tier', () => {
    const s = makeState({
      plots: {
        cabbage: { unlocked: true, butterflies: 60 },
        fennel: { unlocked: true, butterflies: 1e6 },
      },
    });
    expect(releasableGroups(s, 'backyard')).toBeGreaterThan(0);
    const after = gameReducer(s, { type: 'RELEASE_ALL', band: 'backyard' });
    expect(releasableGroups(after, 'backyard')).toBe(0);
    expect(after.plots.fennel).toEqual(s.plots.fennel);
  });
});

describe('folding bands', () => {
  test('a band folds and unfolds', () => {
    const s = makeState();
    const folded = gameReducer(s, { type: 'TOGGLE_BAND', band: 'backyard' });
    expect(folded.settings.collapsedBands).toEqual(['backyard']);
    const open = gameReducer(folded, { type: 'TOGGLE_BAND', band: 'backyard' });
    expect(open.settings.collapsedBands).toEqual([]);
  });
});

describe('storage outlook', () => {
  test('filling, draining, full, steady and unlimited stores', () => {
    const filling = makeState({
      upgrades: ['gnomeVillage'],
      population: 4,
      jobs: { composter: 4 },
      resources: { fertilizer: 400 },
    });
    const f = storageOutlook(filling, 'fertilizer');
    expect(f.kind).toBe('filling');
    expect(f.seconds).toBeGreaterThan(0);

    const thirsty = makeState({
      resources: { water: 10 },
      plots: { cabbage: { unlocked: true, plants: 10 } },
    });
    const d = storageOutlook(thirsty, 'water');
    expect(d.kind).toBe('draining');
    expect(d.seconds).toBeGreaterThan(0);

    expect(
      storageOutlook(makeState({ resources: { water: 500 } }), 'water').kind
    ).toBe('full');
    expect(storageOutlook(makeState(), 'clay').kind).toBe('steady');
    expect(storageOutlook(makeState(), 'crystalis').kind).toBe('unlimited');
  });
});

describe('what each gnome does', () => {
  test('gatherers, refiners, gardeners, guardians and builders', () => {
    const s = makeState();
    expect(jobOutputLabel(s, 'composter')).toMatch(/^\+[\d.]+ 🍂\/s each$/);
    expect(jobOutputLabel(s, 'soilMixer')).toMatch(
      /^2 🪱 → 1 🟫, [\d.]+ 🪱\/s each$/
    );
    expect(jobOutputLabel(s, 'gardener')).toBe('+5% caterpillar spawning each');
    expect(jobOutputLabel(s, 'guardian')).toBe('covers 2 planted plots each');
    expect(jobOutputLabel(s, 'builder')).toMatch(/labor\/s each$/);
  });
});
