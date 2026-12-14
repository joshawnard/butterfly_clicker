import {
  CATERPILLAR_SPRITES,
  MAX_SHOWN,
  caterpillarsShown,
} from './caterpillarSprites';

describe('caterpillar sprites', () => {
  test('three instars, each a tidy grid with every key in its palette', () => {
    expect(CATERPILLAR_SPRITES).toHaveLength(3);
    for (const def of CATERPILLAR_SPRITES) {
      const width = def.rows[0].length;
      for (const row of def.rows) {
        expect(row).toHaveLength(width);
        for (const ch of row) {
          if (ch !== '.') expect(def.palette[ch]).toBeDefined();
        }
      }
    }
  });

  test('each instar is bigger than the last', () => {
    const widths = CATERPILLAR_SPRITES.map((d) => d.rows[0].length);
    expect([...widths].sort((a, b) => a - b)).toEqual(widths);
    expect(new Set(widths).size).toBe(3);
  });
});

describe('caterpillarsShown', () => {
  test('none until one is growing, then at least one', () => {
    expect(caterpillarsShown(0, 30, 3)).toBe(0);
    expect(caterpillarsShown(0.5, 30, 3)).toBe(0);
    expect(caterpillarsShown(1, 30, 3)).toBe(1);
  });

  test('more with more plants and a fuller plot, up to the limit', () => {
    expect(caterpillarsShown(30, 30, 3)).toBe(3);
    expect(caterpillarsShown(15, 60, 6)).toBe(2);
    expect(caterpillarsShown(600, 600, 60)).toBe(MAX_SHOWN);
  });
});
