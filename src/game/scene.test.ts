import { PlotId } from './config';
import { MAX_SPRITES, allocateSprites } from './scene';

const sum = (a: [PlotId, number][]) => a.reduce((n, [, c]) => n + c, 0);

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
