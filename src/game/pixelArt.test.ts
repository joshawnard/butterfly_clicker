import {
  BLEND_UPGRADE_IDS,
  BUILDING_IDS,
  GARDEN_EXPANSIONS,
  JOB_IDS,
  RESOURCES,
  SETTLEMENT_TITLES,
  UPGRADES,
} from './config';
import { BOULDERS, UPGRADE_DECOR } from './decorSprites';
import { GARDEN_DEITIES } from './deitySprites';
import { FLOWER_SPRITES } from './flowerSprites';
import { ICON_SPRITES, splitIcons } from './iconSprites';
import { overlay, pixelArt, rowTile, spriteUrl } from './pixelArt';
import { SOIL } from './plantSprites';
import * as scenery from './scenerySprites';
import { seasonOf } from './season';
import { BUILDING_SPRITES, SETTLEMENT_SPRITES, TREES } from './isoSprites';
import { GNOME_SPRITES, IDLE_GNOME, SLEEPING_GNOME } from './villageSprites';

const blend = (i: number) => UPGRADES[BLEND_UPGRADE_IDS[i]].blend!;

describe('pixel art', () => {
  const all = [
    ...Object.values(ICON_SPRITES),
    ...Object.values(GNOME_SPRITES),
    ...Object.values(BUILDING_SPRITES),
    ...TREES,
    ...Object.values(SETTLEMENT_SPRITES),
    ...scenery.GROUND_SPRITES.flat(),
    ...scenery.STARTER_FLOWERS,
    ...scenery.frontRow(BLEND_UPGRADE_IDS.map((_, i) => blend(i))),
    IDLE_GNOME,
    SLEEPING_GNOME,
    scenery.BEE,
    scenery.MAGPIE,
    scenery.SONGBIRD,
    scenery.RAINDROP,
    scenery.SNOWFLAKE,
    scenery.PETAL,
    scenery.SUNMOTE,
    ...BOULDERS,
    ...Object.values(UPGRADE_DECOR),
    ...Object.values(GARDEN_DEITIES),
    scenery.MOON,
    ...scenery.CLOUDS,
  ];

  test('every sprite has even rows and only uses its palette', () => {
    for (const { name, palette, rows } of all) {
      const colours = { ...SOIL, ...palette };
      expect(new Set(rows.map((r) => r.length)).size, name).toBe(1);
      for (const ch of new Set(rows.join('')))
        if (ch !== '.')
          expect(colours[ch], `${name} "${ch}"`).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  test('every job, building, resource and expansion has one', () => {
    expect(Object.keys(GNOME_SPRITES).sort()).toEqual([...JOB_IDS].sort());
    expect(Object.keys(BUILDING_SPRITES).sort()).toEqual(
      [...BUILDING_IDS].sort()
    );
    expect(Object.keys(SETTLEMENT_SPRITES)).toEqual(
      SETTLEMENT_TITLES.map((t) => t.title)
    );
    for (const { icon } of Object.values(RESOURCES))
      expect(ICON_SPRITES).toHaveProperty([icon]);
    expect(scenery.GROUND_SPRITES).toHaveLength(GARDEN_EXPANSIONS.length);
  });

  test('gnomes are 16 by 16, and no building outgrows its plot', () => {
    for (const { name, rows } of Object.values(BUILDING_SPRITES)) {
      expect(rows.length, name).toBeLessThanOrEqual(28);
      expect(rows[0].length, name).toBeLessThanOrEqual(28);
    }
    for (const { name, rows } of Object.values(GNOME_SPRITES)) {
      expect(rows, name).toHaveLength(16);
      expect(rows[0], name).toHaveLength(16);
    }
  });

  test('overlay draws on top and leaves gaps see-through', () => {
    const base = pixelArt('base', { a: '#000000' }, 'aaa\naaa');
    const top = pixelArt('top', { b: '#ffffff' }, 'b.');
    expect(overlay(base, top, 1, 1).rows).toEqual(['aaa', 'aba']);
  });

  test('a sprite is one cached image, and a row of them one wide image', () => {
    const def = FLOWER_SPRITES.Dandelion;
    expect(spriteUrl(def)).toMatch(/^data:image\/png;base64,/);
    expect(spriteUrl(def)).toBe(spriteUrl(def));
    expect(rowTile([def, def], 2)).toMatchObject({ width: 36, height: 16 });
  });
});

describe('the front row of the garden', () => {
  test('starts with starter flowers', () => {
    expect(scenery.frontRow([])).toEqual(scenery.STARTER_FLOWERS);
  });

  test('plants each blend once, newest first', () => {
    const names = scenery.frontRow([blend(0), blend(1)]).map((d) => d.name);
    expect(names.slice(0, 2)).toEqual(['Dandelion', 'Black-Eyed Susan']);
  });

  test('finer blends of a flower make it glint rather than plant again', () => {
    const [plain] = scenery.frontRow([blend(0)]);
    const row = scenery.frontRow([blend(0), blend(24)]);
    expect(row).toHaveLength(1 + scenery.STARTER_FLOWERS.length);
    expect(row[0].rows).not.toEqual(plain.rows);
  });
});

test('splitIcons picks out only the emoji with an icon', () => {
  expect(splitIcons('+3 🦋 +5 🍯')).toEqual(['+3 ', '🦋', ' +5 ', '🍯']);
  expect(splitIcons('🔍 Search')).toEqual(['🔍 Search']);
});

test.each([
  [0, 'winter'],
  [3, 'spring'],
  [6, 'summer'],
  [9, 'autumn'],
  [11, 'winter'],
])('month %i is %s', (month, season) => {
  expect(seasonOf(new Date(2026, month, 15))).toBe(season);
});
