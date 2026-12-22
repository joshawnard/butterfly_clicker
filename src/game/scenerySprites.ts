// Original pixel art for the Flower Garden: what each expansion plants, and
// the visitors that fly through when something happens.

import { FLOWER_SPRITES } from './flowerSprites';
import { ICON_SPRITES } from './iconSprites';
import { pixelArt } from './pixelArt';
import { LEAF, PlantSpriteDef } from './plantSprites';
import type { BlendInfo } from './config';

const WOOD = { t: '#8a5d38', u: '#5e3d22' };

const daisy = pixelArt(
  'Daisy',
  { ...LEAF, w: '#ffffff', x: '#d5dbe6', y: '#ffc62e' },
  `
  ...ww.ww...
  .wwwwwwwww.
  .wwwyyywww.
  wwwyyyyywww
  .wwwyyywww.
  .xwwwwwwwx.
  ...xx.xx...
  .....d.....
  .gg..d.....
  ..ggd..gg..
  ....ddgg...
  .....d.....`
);
const tulip = pixelArt(
  'Tulip',
  { ...LEAF, r: '#ee5a7a', s: '#c23557' },
  `
  ..r.r.r..
  ..rrrrr..
  ..rrrrs..
  ..rrrss..
  ...rss...
  ....d....
  g...d...g
  gg..d..gg
  .gg.d.gg.
  ..ggdgg..
  ...gdg...
  ....d....`
);
const poppy = pixelArt(
  'Poppy',
  { ...LEAF, r: '#f0705a', s: '#c8432f', k: '#4a2a2a' },
  `
  ..rrrrr..
  .rrrrrrr.
  rrrkkkrrr
  rrrkkkrrs
  .rrrrrss.
  ..sssss..
  ....d....
  ....d..g.
  .gg.d.gg.
  ..ggdgg..
  ....d....`
);
const grass = pixelArt(
  'Prairie grass',
  { g: '#a9b84a', l: '#d8c86a', d: '#7a8f36' },
  `
  .l....l....
  .ll..ll..l.
  .l.l.l..ll.
  .g..lg..l..
  ..g..g.g...
  ..g.g..g..g
  g..gg.g..g.
  .g.gdgg.g..
  ..ggdgdgg..
  ...gdddg...`
);
const sprout = pixelArt(
  'Sprout',
  { ...LEAF },
  `
  gg.....gg
  gllg.gllg
  .gllgllg.
  ..ggdgg..
  ....d....
  ....d....`
);
const shrub = pixelArt(
  'Shrub',
  { ...LEAF, r: '#d8553f' },
  `
  ....gggg.....
  ..ggglggggg..
  .gglggggrlgg.
  .ggggrgggggg.
  gglggggglgggg
  ggggglggggrgd
  dggrggggdggdd
  .ddggddggddd.
  ..ddddddddd..`
);
const tree = pixelArt(
  'Tree',
  { ...LEAF, ...WOOD },
  `
  .....gggg.....
  ...gggllggg...
  ..gglgggglgg..
  .gggggggggggg.
  .glggglggggdg.
  ggggggggglgggd
  gglgggdgggggdd
  .dggggggggddd.
  ..dddggdddd...
  .....ttu......
  .....ttu......
  .....ttu......
  ....tttuu.....`
);
const pine = pixelArt(
  'Pine',
  { g: '#3f8a4a', d: '#28613a', l: '#6bb06a', ...WOOD },
  `
  .....g.....
  ....lgd....
  ...lggdd...
  ....lgd....
  ...lgggd...
  ..lggggdd..
  ...lgggd...
  ..lggggdd..
  .lgggggddd.
  lgggggggddd
  ....ttu....
  ....ttu....`
);
const lily = pixelArt(
  'Water lily',
  { ...LEAF, p: '#f7a8cc', q: '#e07aa8', y: '#ffd23a', b: '#7cc4ee' },
  `
  .....p.....
  ..p.ppp.p..
  ..pppyppp..
  .qpppypppq.
  ..qqpppqq..
  .gggggggggg
  bbggggggbbb
  .bbbbbbbbb.`
);
const mountain = pixelArt(
  'Mountain',
  { s: '#8f9bab', S: '#6f7b8c', w: '#f4f8fc' },
  `
  .......ww.......
  ......wwwS......
  .....wwwwSS.....
  .....swwsSS.....
  ....ssswsSSS....
  ...sssssSSSSS...
  ..sssssssSSSSS..
  ..ssssssSSSSSS..
  .ssssssssSSSSSS.
  sssssssssSSSSSSS
  ssssssssSSSSSSSS`
);

/** What each expansion plants, nearest first. */
export const GROUND_SPRITES: PlantSpriteDef[][] = [
  [daisy, sprout, daisy, grass],
  [tree, shrub, shrub],
  [poppy, tulip, daisy, tulip],
  [grass],
  [FLOWER_SPRITES['Oxeye Sunflower'], FLOWER_SPRITES['Blue Vervain']],
  [lily, grass, lily],
  [pine, tree, pine],
  [mountain, pine, pine],
];

/** The front row before any nectar blend is bought. */
export const STARTER_FLOWERS = [daisy, grass, tulip, sprout, poppy, grass];

const GRADE_GLINT = { Golden: '#ffd21f', Aged: '#ff8a1f', Royal: '#b06af0' };

/** A flower with a glint for each finer blend of it you own. */
const withGlints = (
  def: PlantSpriteDef,
  grades: (keyof typeof GRADE_GLINT)[]
): PlantSpriteDef => {
  if (grades.length === 0) return def;
  const rows = def.rows.map((row) => [...row]);
  const palette: Record<string, string> = { ...def.palette, '*': '#ffffff' };
  grades.forEach((grade, i) => {
    const key = String(i + 1);
    palette[key] = GRADE_GLINT[grade];
    const [x, y] = i === 0 ? [14, 1] : [1, 1];
    for (const [dx, dy] of [
      [0, -1],
      [-1, 0],
      [1, 0],
      [0, 1],
    ])
      rows[y + dy][x + dx] = key;
    rows[y][x] = '*';
  });
  return { name: def.name, palette, rows: rows.map((r) => r.join('')) };
};

/**
 * The front row of the garden: every blend you've bought plants its flower,
 * newest first, and its Golden and Aged versions make it glint. Starter
 * flowers fill in until there are enough.
 */
export const frontRow = (blends: BlendInfo[]): PlantSpriteDef[] => {
  const planted = new Map<BlendInfo['flower'], (keyof typeof GRADE_GLINT)[]>();
  for (const { flower, grade } of blends) {
    const grades = planted.get(flower) ?? [];
    if (grade) grades.push(grade);
    planted.set(flower, grades);
  }
  const flowers = [...planted]
    .reverse()
    .map(([flower, grades]) =>
      withGlints(FLOWER_SPRITES[flower], grades.slice(0, 2))
    );
  return flowers.length >= 8 ? flowers : [...flowers, ...STARTER_FLOWERS];
};

// ---------------------------------------------------------------- visitors

export const FAIRY = ICON_SPRITES['🧚'];
export const WASP = ICON_SPRITES['🐝'];
export const APHID = ICON_SPRITES['🐛'];
export const LEAF_FALLING = ICON_SPRITES['🍂'];
export const NECTAR_JAR = ICON_SPRITES['🍯'];
export const MUSHROOM = ICON_SPRITES['🍄'];

export const BEE = pixelArt(
  'Bee',
  { y: '#ffcf2e', k: '#3a2c18', w: '#e4f2f8' },
  `
  ..ww.ww.
  ..wwww..
  .ykykyk.
  yykykykk
  .ykykyk.`
);
export const MAGPIE = pixelArt(
  'Magpie',
  { k: '#1f2430', w: '#f6f6f2', b: '#3a6fa8', g: '#2f8a7a', y: '#ffce5c' },
  `
  ....kkkk............
  .....kbbkk..........
  ......wwbkk...kkk...
  .......wwbkkkkkwkk..
  gg......wwkkkkkkkkkk
  .gggk..kwwwkkkkk....
  ...gkkkkkwwwwkkk....
  .....kkkkkwwwww.y...
  .........wwwww..yy..
  ...........k.k......`
);
export const SONGBIRD = pixelArt(
  'Songbird',
  { b: '#5e8fd8', c: '#3a62a5', o: '#f09a3a', w: '#f4e8dc', k: '#1f2a3a' },
  `
  ...cc...........
  ...cbbc.........
  ....cbbb..bbb...
  .....cbbbbbkbb..
  cc....bbbbbbbboo
  .cccbbbbbboooo..
  ...ccbbbboooo...
  .....bbbwwww....
  .......www......`
);
const flake = (name: string, colour: string, art: string) =>
  pixelArt(name, { a: colour }, art);
export const RAINDROP = flake('Raindrop', '#4aa3e6', '.a\n.a\na.\na.');
export const SNOWFLAKE = flake('Snowflake', '#ffffff', '.a.\naaa\n.a.');
export const PETAL = flake('Petal', '#f7a8cc', '.aa\naaa\naa.');
export const SUNMOTE = flake('Sunmote', '#ffd24a', '.a.\naaa\n.a.');

/** The moon that crosses the Flower Garden's sky; the sun is only light. */
export const MOON = pixelArt(
  'Moon',
  { w: '#fdf8e4', m: '#ebe4cd', c: '#cfc8bd' },
  `
  ....wwww....
  ..wwwwwwmm..
  .wwwwccwwmm.
  .wwwwccwwmm.
  wwwwwwwwwmmm
  wwcwwwwwmmmm
  wwwwwwwccmmm
  wwwwwwwccmmm
  .wwccwwwmmm.
  .wwwwwwmmmm.
  ..mmmmmmmm..
  ....mmmm....`
);

/** Clouds, from a small puff to a long bank. */
export const CLOUDS = [
  `
  .......wwww.........
  .....wwwwwwww.......
  ....wwwwwwwwww.ww...
  ..wwwwwwwwwwwwwwwww.
  .wwwwwwwwwwwwwwwwwww
  .sswwwwwsswwwwwwsss.
  ...sssss..ssssss....`,
  `
  ...........wwwww..............
  .........wwwwwwwww....www.....
  ....www.wwwwwwwwwww.wwwwwww...
  ..wwwwwwwwwwwwwwwwwwwwwwwwwww.
  .wwwwwwwwwwwwwwwwwwwwwwwwwwwww
  wwwwwwwwwwwwwwwwwwwwwwwwwwwwww
  .sswwwwwwssswwwwwwwwsswwwwwss.
  ...ssssss..sssssssss..sssss...`,
  `
  ....www.......
  ..wwwwwww.ww..
  .wwwwwwwwwwww.
  wwwwwwwwwwwwww
  .sswwwwsswwss.
  ...ssss..ss...`,
].map((art) => pixelArt('Cloud', { w: '#ffffff', s: '#dfe8f6' }, art));
