import {
  MAX_BOULDERS,
  MAX_PIECES,
  basker,
  clearings,
  gardenDecor,
  gardenGnomes,
} from './decor';
import { DECOR_UPGRADES } from './decorSprites';
import { deserialize, serialize } from './save';
import { createInitialState, makeState } from './state';

const boulders = (seed: number, expansions = 0) =>
  gardenDecor(seed, expansions, []);

describe('garden decorations', () => {
  test('every garden is laid out differently, but always the same way', () => {
    expect(boulders(1)).toEqual(boulders(1));
    expect(boulders(1)).not.toEqual(boulders(2));
  });

  test('one boulder to start with, and a few more as the garden grows', () => {
    expect(boulders(5)).toHaveLength(1);
    expect(boulders(5, 2)).toHaveLength(2);
    expect(boulders(5, 50)).toHaveLength(MAX_BOULDERS);
    expect(boulders(5, 50)).toEqual(expect.arrayContaining(boulders(5)));
  });

  test('a few upgrades are out at once: dishes, the newest, and a daily one', () => {
    const out = (day: number) =>
      gardenDecor(9, 0, DECOR_UPGRADES, day).flatMap((d) =>
        d.kind === 'upgrade' ? [d.upgrade] : []
      );
    expect(out(0)).toHaveLength(MAX_PIECES);
    expect(out(0).slice(0, 2)).toEqual(['puddlingDishes', 'deepWells']);
    expect(out(1).slice(0, 2)).toEqual(out(0).slice(0, 2));
    expect(out(1)[2]).not.toBe(out(0)[2]);
  });

  test('everything has room for a clearing of its own', () => {
    for (let seed = 0; seed < 50; seed++) {
      const lefts = gardenDecor(seed, 8, DECOR_UPGRADES)
        .map((d) => d.left)
        .sort((a, b) => a - b);
      expect(lefts[0]).toBeGreaterThanOrEqual(0);
      expect(lefts.at(-1)).toBeLessThan(83);
      lefts.slice(1).forEach((l, i) => expect(l - lefts[i]).toBeGreaterThan(9));
    }
  });

  test('a clearing leaves out two whole flowers', () => {
    expect(clearings([])).toBe('none');
    expect(clearings(['20%'])).toContain(
      'transparent calc(round(down, 20%, 33.25px) + 66.5px)'
    );
  });

  test('only species you have released bask, and not all the time', () => {
    expect(basker(1, 0, 0, [])).toBeNull();
    const seen = Array.from({ length: 60 }, (_, i) =>
      basker(1, 0, i, ['cabbage', 'clover'])
    );
    expect(new Set(seen)).toEqual(new Set([null, 'cabbage', 'clover']));
  });

  test('more gnomes help as you hire, from the jobs you fill', () => {
    const helpers = (population: number, jobs = {}) =>
      gardenGnomes(makeState({ population, jobs }));
    expect(helpers(0)).toEqual([]);
    expect(helpers(1)).toEqual(['idle']);
    expect(helpers(15, { gardener: 2, waterCarrier: 3 })).toEqual([
      'gardener',
      'waterCarrier',
    ]);
    expect(helpers(5000, { forager: 1 })).toHaveLength(3);
  });

  test('the layout is kept in the save, and old saves get one', () => {
    const state = createInitialState(77);
    expect(deserialize(serialize(state, 0), 5).gardenSeed).toBe(77);
    const { gardenSeed: _, ...old } = JSON.parse(serialize(state, 0));
    expect(deserialize(JSON.stringify(old), 5).gardenSeed).toBe(5);
    const broken = JSON.stringify({ ...old, gardenSeed: 'x' });
    expect(deserialize(broken, 5).gardenSeed).toBeGreaterThanOrEqual(0);
  });
});
