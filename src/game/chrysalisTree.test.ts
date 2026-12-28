import { CHRYSALIS, PLOT_IDS } from './config';
import { treePicture } from './chrysalisTreeArt';
import { crawl, plotPlaces, treeShape, treeSpots } from './chrysalisTree';

/** Tree pixels: a phone, a small window, a laptop and a wide screen. */
const SIZES = [
  [160, 122],
  [300, 122],
  [520, 122],
  [760, 130],
] as const;
const SHAPES = SIZES.flatMap(([w, h]) =>
  [1, 4, 5, 10, 11, 20].map((plots) => ({
    plots,
    tree: treeShape(plots, w, h),
  }))
);
const named = SHAPES.map(
  (s) => [`${s.plots} plots, ${s.tree.width} wide`, s] as const
);

describe('the chrysalis tree', () => {
  test.each(named)('%s: three places for every open plot', (_, s) => {
    const places = plotPlaces(s.tree);
    const all = PLOT_IDS.slice(0, s.plots).flatMap((id) => places.get(id)!);
    expect(all).toHaveLength(s.plots * CHRYSALIS.maxReady);
    // Never so close that one can't be told from the next.
    all.forEach((a, i) =>
      all
        .slice(i + 1)
        .forEach((b) =>
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(6)
        )
    );
  });

  test.each(named)('%s: places hang in the open, in view', (_, { tree }) => {
    for (const { x, y } of treeSpots(tree)) {
      expect(x).toBeGreaterThan(tree.trunk + tree.half + 6);
      expect(x).toBeLessThan(tree.width - 4);
      // A chrysalis is 11 tall.
      expect(y + 12).toBeLessThan(tree.ground - 8);
    }
  });

  test.each(named)('%s: the trunk is bare of leaves', (_, { tree }) => {
    const { width, height, data } = treePicture(tree);
    expect(data).toHaveLength(width * height * 4);
    // Down the middle of the trunk is only bark, lichen or moss, and never as
    // green as a leaf.
    for (let y = 0; y < tree.hollow.y - 12; y++) {
      const at = (y * width + tree.trunk) * 4;
      expect(data[at + 3]).toBe(255);
      expect(data[at + 1] - data[at]).toBeLessThan(40);
    }
  });

  test('the light moves over it without changing its shape', () => {
    const tree = treeShape(20, 520, 122);
    const [left, over, right] = [1, 0, -1].map((sun) => treePicture(tree, sun));
    const solid = (p: typeof left) =>
      p.data.filter((_, i) => i % 4 === 3).reduce((n, a) => n + a / 255, 0);
    expect(Math.abs(solid(left) - solid(right))).toBeLessThan(
      solid(over) * 0.02
    );
    /** How bright one side of the bare trunk is. */
    const side = (p: typeof left, from: number) => {
      let sum = 0;
      for (let y = 55; y < 90; y++)
        for (let x = from; x < from + 4; x++)
          sum += p.data[(y * tree.width + x) * 4];
      return sum;
    };
    const [west, east] = [tree.trunk - 8, tree.trunk + 7];
    expect(side(left, west)).toBeGreaterThan(side(left, east) * 1.2);
    expect(side(right, east)).toBeGreaterThan(side(right, west) * 1.2);
  });

  test('a caterpillar crosses the grass, climbs, and ends at its place', () => {
    for (const { tree } of SHAPES)
      treeSpots(tree).forEach((spot, seed) => {
        const start = crawl(tree, spot, 0, seed);
        expect(start.y).toBeCloseTo(tree.ground);
        expect(Math.abs(start.x - tree.trunk)).toBeGreaterThan(20);
        const end = crawl(tree, spot, 1, seed);
        expect(end.x).toBeCloseTo(spot.x);
        expect(Math.abs(end.y - spot.y)).toBeLessThan(18);
        expect(end.face).toBe(1);
      });
  });
});
