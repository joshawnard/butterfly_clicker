import { BUILDING_IDS, BuildingId } from './config';
import { settlementTitle } from './selectors';
import { makeState } from './state';
import {
  VILLAGE,
  buildingSpot,
  buildingsShown,
  gnomesShown,
  treeSpots,
  villageZoom,
} from './village';

const counts = (n: number) =>
  Object.fromEntries(BUILDING_IDS.map((id) => [id, n])) as Record<
    BuildingId,
    number
  >;
const every = BUILDING_IDS.flatMap((id) =>
  Array.from({ length: buildingsShown(id, 1e6) }, (_, i) => buildingSpot(id, i))
);

describe('the village scene', () => {
  test.each(BUILDING_IDS)('%s goes up one by one, then more slowly', (id) => {
    expect([0, 1, 2, 3].map((n) => buildingsShown(id, n))).toEqual([
      0, 1, 2, 3,
    ]);
    let last = 0;
    for (let n = 0; n < 400; n++) {
      const shown = buildingsShown(id, n);
      expect(shown - last).toBeGreaterThanOrEqual(0);
      expect(shown - last).toBeLessThanOrEqual(1);
      last = shown;
    }
    expect(last).toBeLessThan(25);
    expect(buildingsShown(id, 30)).toBeGreaterThan(buildingsShown(id, 10));
  });

  test('a full village has a place of its own for everything', () => {
    for (const spots of BUILDING_IDS)
      expect(buildingSpot(spots, buildingsShown(spots, 1e6) - 1)).toBeDefined();
    expect(every.length).toBeGreaterThan(150);
    for (const { x, y } of every) {
      expect(Math.abs(x)).toBeLessThan(VILLAGE.width / 2);
      expect(Math.abs(y)).toBeLessThan(VILLAGE.height / 2);
    }
    expect(new Set(every.map(({ x, y }) => `${x},${y}`)).size).toBe(
      every.length
    );
  });

  test('building clears trees, and the view draws back', () => {
    expect(treeSpots(counts(100)).length).toBeLessThan(
      treeSpots(counts(1)).length
    );
    expect(villageZoom([buildingSpot('gnomeHut', 0)])).toBeGreaterThan(1.5);
    expect(villageZoom(every)).toBe(1);
  });

  test('a few gnomes stand in for a crowd', () => {
    expect([0, 1, 2, 7, 1000].map(gnomesShown)).toEqual([0, 1, 2, 4, 6]);
  });
});

test('a village keeps earning grander titles, up to an empire', () => {
  const titles = [0, 5, 99, 100, 150, 199, 200].map((population) =>
    settlementTitle(makeState({ population }))
  );
  expect(titles).toEqual([
    'Empty Glade',
    'Hamlet',
    'Town',
    'Gnome City',
    'Gnome Kingdom',
    'Gnome Kingdom',
    'Gnome Empire',
  ]);
});
