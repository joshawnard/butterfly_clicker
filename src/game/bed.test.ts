import { grassTile, plantSpot, plantSpots, rowOf, soilPatch } from './bed';

describe('plant beds', () => {
  test('planting more never moves the plants already there', () => {
    const at = (n: number) =>
      new Map(plantSpots(n).map((s) => [s.k, [s.x, s.depth]]));
    const few = at(10);
    const many = at(200);
    expect(many.size).toBe(200);
    for (const [k, spot] of few) expect(many.get(k)).toEqual(spot);
  });

  test('every plant stands inside the bed, nearer ones drawn last', () => {
    const spots = plantSpots(300);
    for (const { x, depth } of spots) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(1);
      expect(depth).toBeGreaterThanOrEqual(0);
      expect(depth).toBeLessThan(1);
    }
    const depths = spots.map((s) => s.depth);
    expect(depths).toEqual([...depths].sort((a, b) => a - b));
  });

  test('plants spread over the whole bed, in every row', () => {
    const spots = Array.from({ length: 50 }, (_, k) => plantSpot(k));
    for (const row of [0, 1, 2])
      expect(spots.filter((s) => rowOf(s) === row).length).toBeGreaterThan(9);
    for (const third of [0, 1, 2])
      expect(
        spots.filter((s) => Math.min(2, Math.floor(s.x * 3)) === third).length
      ).toBeGreaterThan(9);
  });

  test('soil is bare in the middle and clear at the corners', () => {
    const { data, width, height } = soilPatch(66, 26, 3);
    expect(data[3]).toBe(0);
    expect(data[((height / 2) * width + width / 2) * 4 + 3]).toBe(255);
  });

  test('grass is colourful but lets each habitat show through', () => {
    const { data, width, height } = grassTile();
    expect([width, height]).toEqual([128, 128]);
    const colours = new Set<string>();
    let cover = 0;
    for (let i = 0; i < data.length; i += 4) {
      cover += data[i + 3] / 255;
      if (data[i + 3]) colours.add(data.slice(i, i + 3).join());
    }
    expect(colours.size).toBeGreaterThan(20);
    expect(cover / (width * height)).toBeLessThan(0.6);
  });
});
