import { PlotId } from './config';
import { MAX_SCENE, MAX_SPRITES, allocateSprites, sceneCount } from './scene';

const sum = (a: [PlotId, number][]) => a.reduce((n, [, c]) => n + c, 0);

test('the scene keeps filling as groups are released, up to a limit', () => {
  expect(sceneCount(12)).toBe(12);
  expect(sceneCount(MAX_SPRITES)).toBe(MAX_SPRITES);
  expect(sceneCount(100)).toBeGreaterThan(MAX_SPRITES);
  expect(sceneCount(1_000)).toBeGreaterThan(sceneCount(100));
  expect(sceneCount(1e9)).toBe(MAX_SCENE);
});

test('small gardens draw every group', () => {
  const counts: [PlotId, number][] = [
    ['cabbage', 3],
    ['fennel', 2],
  ];
  expect(allocateSprites(counts)).toEqual(counts);
});

test('big gardens share the slots in proportion, keeping every species', () => {
  const counts: [PlotId, number][] = [
    ['cabbage', 300],
    ['clover', 100],
    ['nickerbean', 1],
  ];
  const out = allocateSprites(counts);
  expect(sum(out)).toBe(MAX_SPRITES);
  const slots = Object.fromEntries(out);
  expect(slots.nickerbean).toBe(1);
  expect(slots.cabbage).toBeGreaterThan(slots.clover * 2);
});

test('with more species than slots, the rarest are drawn', () => {
  const counts: [PlotId, number][] = [
    ['cabbage', 5],
    ['clover', 5],
    ['nickerbean', 5],
  ];
  expect(allocateSprites(counts, 2).map(([id]) => id)).toEqual([
    'clover',
    'nickerbean',
  ]);
});
