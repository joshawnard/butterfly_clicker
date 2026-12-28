import { treeShape } from './chrysalisTree';
import { BIRDS, BIRD_IDS, birdsAt, squirrelAt } from './treeLife';

const tree = treeShape(20, 520, 116);
const HOUR = Array.from({ length: 3600 * 4 }, (_, i) => i / 4);

describe('who visits the tree', () => {
  test('every bird has its art, all one width a line', () => {
    for (const id of BIRD_IDS)
      for (const def of [BIRDS[id].perched, ...BIRDS[id].flying])
        for (const row of def.rows) {
          expect(row).toHaveLength(def.rows[0].length);
          for (const ch of row)
            if (ch !== '.') expect(def.palette[ch]).toBeDefined();
        }
  });

  test('birds come and go through the day, and all kinds turn up', () => {
    const seen = new Set<string>();
    let empty = 0;
    for (const t of HOUR) {
      const birds = birdsAt(tree, t, 7, false);
      if (birds.length === 0) empty++;
      birds.forEach((b) => seen.add(b.id));
      // Two never share a perch.
      const still = birds.filter((b) => !b.flying);
      if (still.length === 2) expect(still[0].x).not.toBe(still[1].x);
    }
    expect([...seen].sort()).toEqual(
      BIRD_IDS.filter((id) => id !== 'owl').sort()
    );
    expect(empty / HOUR.length).toBeGreaterThan(0.2);
    expect(empty / HOUR.length).toBeLessThan(0.7);
  });

  test('only an owl is out at night, and the squirrel is asleep', () => {
    const seen = new Set<string>();
    for (const t of HOUR) {
      birdsAt(tree, t, 7, true).forEach((b) => seen.add(b.id));
      expect(squirrelAt(t, 7, true)).toBeNull();
    }
    expect([...seen]).toEqual(['owl']);
  });

  test('the squirrel looks out now and then, and sometimes runs', () => {
    const visits = HOUR.map((t) => squirrelAt(t, 7, false));
    const share = visits.filter(Boolean).length / HOUR.length;
    expect(share).toBeGreaterThan(0.05);
    expect(share).toBeLessThan(0.25);
    expect(visits.some((v) => v?.kind === 'running')).toBe(true);
  });
});
