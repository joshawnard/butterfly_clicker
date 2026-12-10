import { PLOT_IDS } from './config';
import {
  PLANT_SPRITES,
  PLANT_SPRITE_SIZE,
  SOIL,
  plantToRects,
} from './plantSprites';

describe('plant sprites', () => {
  test('one per plot, in plot order', () => {
    expect(Object.keys(PLANT_SPRITES)).toEqual([...PLOT_IDS]);
  });

  test.each(PLOT_IDS)('%s is 16 rows of 16 characters', (id) => {
    const { rows } = PLANT_SPRITES[id];
    expect(rows).toHaveLength(PLANT_SPRITE_SIZE);
    rows.forEach((row) => expect(row).toHaveLength(PLANT_SPRITE_SIZE));
  });

  test.each(PLOT_IDS)('%s only uses palette or soil characters', (id) => {
    const palette = { ...SOIL, ...PLANT_SPRITES[id].palette };
    for (const ch of PLANT_SPRITES[id].rows.join('')) {
      if (ch !== '.') expect(palette, `char "${ch}"`).toHaveProperty(ch);
    }
    for (const value of Object.values(palette)) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  test('no two plants look the same', () => {
    const drawings = PLOT_IDS.map((id) => PLANT_SPRITES[id].rows.join('\n'));
    expect(new Set(drawings).size).toBe(PLOT_IDS.length);
  });

  test('rects merge runs of one colour and skip transparency', () => {
    const rects = plantToRects(PLANT_SPRITES.cabbage);
    const soilRow = rects.filter((r) => r.y === 15);
    expect(soilRow).toEqual([{ x: 2, y: 15, w: 12, fill: SOIL.n }]);
    expect(rects.every((r) => r.fill)).toBe(true);
  });
});
