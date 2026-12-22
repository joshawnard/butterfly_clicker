import { BLEND_FLOWERS, BLEND_UPGRADE_IDS, UPGRADES } from './config';
import { FLOWER_SPRITES } from './flowerSprites';
import { PLANT_SPRITE_SIZE } from './plantSprites';

describe('flower sprites', () => {
  test('one per nectar blend flower', () => {
    expect(Object.keys(FLOWER_SPRITES)).toEqual([...BLEND_FLOWERS]);
    for (const id of BLEND_UPGRADE_IDS) {
      expect(FLOWER_SPRITES).toHaveProperty([UPGRADES[id].blend!.flower]);
    }
  });

  test.each(BLEND_FLOWERS)('%s is 16 by 16 and only uses its palette', (id) => {
    const { palette, rows } = FLOWER_SPRITES[id];
    expect(rows).toHaveLength(PLANT_SPRITE_SIZE);
    rows.forEach((row) => expect(row).toHaveLength(PLANT_SPRITE_SIZE));
    for (const ch of rows.join('')) {
      if (ch !== '.') expect(palette, `char "${ch}"`).toHaveProperty(ch);
    }
    for (const value of Object.values(palette)) {
      expect(value).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  test('no two flowers look the same', () => {
    const drawings = BLEND_FLOWERS.map((id) =>
      FLOWER_SPRITES[id].rows.join('\n')
    );
    expect(new Set(drawings).size).toBe(BLEND_FLOWERS.length);
  });
});
