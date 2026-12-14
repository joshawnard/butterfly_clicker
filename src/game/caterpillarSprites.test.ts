import { PLOT_IDS } from './config';
import {
  CATERPILLARS,
  MAX_SHOWN,
  caterpillarSprites,
  caterpillarsShown,
} from './caterpillarSprites';

describe('caterpillar sprites', () => {
  test('every species has its own, each a tidy grid with a full palette', () => {
    expect(Object.keys(CATERPILLARS).sort()).toEqual([...PLOT_IDS].sort());
    for (const plot of PLOT_IDS) {
      const sprites = caterpillarSprites(plot);
      expect(sprites).toHaveLength(3);
      for (const def of sprites) {
        const width = def.rows[0].length;
        for (const row of def.rows) {
          expect(row).toHaveLength(width);
          for (const ch of row) {
            if (ch !== '.') expect(def.palette[ch]).toBeDefined();
          }
        }
      }
    }
  });

  test('each instar is bigger than the last', () => {
    for (const plot of PLOT_IDS) {
      const widths = caterpillarSprites(plot).map((d) => d.rows[0].length);
      expect([...widths].sort((a, b) => a - b)).toEqual(widths);
    }
  });

  test('no two species look the same when fully grown', () => {
    const looks = PLOT_IDS.map((plot) => {
      const late = caterpillarSprites(plot)[2];
      return late.rows
        .map((row) => [...row].map((ch) => late.palette[ch] ?? '.').join(','))
        .join('|');
    });
    expect(new Set(looks).size).toBe(PLOT_IDS.length);
  });

  test('swallowtails start out looking like bird droppings', () => {
    expect(caterpillarSprites('fennel')[0].name).toMatch(/bird dropping/);
    expect(caterpillarSprites('milkweed')[0].name).toMatch(/speck/);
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
