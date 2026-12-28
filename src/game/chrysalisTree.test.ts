import { CHRYSALIS, PLOT_IDS } from './config';
import { treePicture } from './chrysalisTreeArt';
import {
  TREE_SHAPES,
  crawl,
  plotPlaces,
  treeShape,
  treeSpots,
} from './chrysalisTree';

describe('the chrysalis tree', () => {
  test('every open plot has three places of its own at every size', () => {
    for (const narrow of [false, true])
      for (let plots = 1; plots <= PLOT_IDS.length; plots++) {
        const places = plotPlaces(treeShape(plots, narrow));
        const all = PLOT_IDS.slice(0, plots).flatMap((id) => places.get(id)!);
        expect(all).toHaveLength(plots * CHRYSALIS.maxReady);
        expect(new Set(all.map((s) => `${s.x},${s.y}`)).size).toBe(all.length);
      }
  });

  test.each(TREE_SHAPES.map((t, i) => [i, t] as const))(
    'tree %d keeps its places inside its picture, clear of the ground',
    (_, tree) => {
      for (const { x, y } of treeSpots(tree)) {
        expect(x).toBeGreaterThan(3);
        expect(x).toBeLessThan(tree.width - 3);
        expect(y).toBeGreaterThan(0);
        // A chrysalis is 11 tall.
        expect(y + 12).toBeLessThan(tree.ground);
      }
      const { width, height, data } = treePicture(tree);
      expect(data).toHaveLength(width * height * 4);
    }
  );

  test('a caterpillar crosses the grass, climbs, and ends at its place', () => {
    for (const tree of TREE_SHAPES)
      treeSpots(tree).forEach((spot, seed) => {
        const start = crawl(tree, spot, 0, seed);
        expect(start.y).toBeCloseTo(tree.ground);
        expect(Math.abs(start.x - tree.width / 2)).toBeGreaterThan(20);
        const end = crawl(tree, spot, 1, seed);
        expect(end.x).toBeCloseTo(spot.x);
        expect(Math.abs(end.y - spot.y)).toBeLessThan(8);
        expect(end.face).toBe(spot.side);
      });
  });
});
