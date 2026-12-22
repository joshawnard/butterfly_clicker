// Original pixel art for the gnome village: one gnome per job, told apart by
// hat colour and tool, and one sprite per building.

import type { BuildingId, JobId } from './config';
import { overlay, pixelArt } from './pixelArt';
import type { PlantSpriteDef } from './plantSprites';

const GNOME = `
  ......h.........
  .....hh.........
  .....hhh........
  ....hhhh........
  ....hhhhh.......
  ...hhhhhhh......
  ...HHHHHHH......
  ...fefffef......
  ...fffpfff......
  ...wwwwwww......
  ..cwwwwwwwc.....
  ..ccwwwwwcc.....
  ..cccwwwccc.....
  ..fyyykyyyf.....
  ...ccccccc......
  ...bbb.bbb......`;

const gnome = (name: string, hat: string, brim: string, coat: string) =>
  pixelArt(
    name,
    {
      h: hat,
      H: brim,
      c: coat,
      f: '#f0c09a',
      p: '#e08f74',
      e: '#2b2320',
      w: '#f4f1ea',
      y: '#6b4528',
      k: '#e8c04a',
      b: '#4a2f1a',
    },
    GNOME
  );

/** Tool colours are digits, so they never clash with the gnome's own. */
const TOOL = {
  1: '#8a5d38',
  2: '#a9b4bd',
  3: '#74808a',
  4: '#3d9be0',
  5: '#d43d2f',
  6: '#ffc62e',
  7: '#e8940c',
  8: '#cc6b3d',
  9: '#5e3d22',
};

const JOB_LOOKS: Record<
  JobId,
  { hat: string; brim: string; coat: string; y: number; tool: string }
> = {
  // A basket of mushrooms.
  forager: {
    hat: '#d43d2f',
    brim: '#a02a20',
    coat: '#5b8a4a',
    y: 9,
    tool: `
    .111.
    1...1
    55155
    11111
    19191
    .111.`,
  },
  // A brimming pail.
  waterCarrier: {
    hat: '#3d7fd0',
    brim: '#285a9c',
    coat: '#8a6bb0',
    y: 9,
    tool: `
    .333.
    3...3
    24442
    22222
    22223
    .223.`,
  },
  // A pitchfork.
  composter: {
    hat: '#8a6235',
    brim: '#5f4020',
    coat: '#7a9a45',
    y: 2,
    tool: `
    2.2.2
    2.2.2
    22222
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..`,
  },
  // A honey dipper.
  crystalMiner: {
    hat: '#f0b323',
    brim: '#b97e0e',
    coat: '#a5552c',
    y: 3,
    tool: `
    .666.
    77777
    .666.
    77777
    .666.
    .7.1.
    .7.1.
    ...1.
    .6.1.
    ...1.
    ...1.`,
  },
  // A trowel.
  gardener: {
    hat: '#4c9a4a',
    brim: '#326b31',
    coat: '#c98a3a',
    y: 6,
    tool: `
    ..2..
    .223.
    .223.
    .223.
    ..3..
    ..3..
    ..1..
    ..1..`,
  },
  // A round shield.
  guardian: {
    hat: '#6d7a88',
    brim: '#48535f',
    coat: '#a83a34',
    y: 7,
    tool: `
    .222.
    25552
    25652
    25652
    25552
    .252.
    ..2..`,
  },
  // A lump of amber.
  gemCutter: {
    hat: '#ec7d22',
    brim: '#ae5410',
    coat: '#5a6aa8',
    y: 8,
    tool: `
    ..7..
    .767.
    76677
    76777
    .777.
    ..7..`,
  },
  // A spade.
  soilMixer: {
    hat: '#6e4a2c',
    brim: '#4a2f1a',
    coat: '#4a8a86',
    y: 3,
    tool: `
    .111.
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    22222
    22223
    22223
    .233.`,
  },
  // A fresh pot.
  potter: {
    hat: '#c96a3e',
    brim: '#944420',
    coat: '#d9c6a0',
    y: 8,
    tool: `
    .888.
    ..8..
    .888.
    88889
    88889
    .899.`,
  },
  // A mallet.
  builder: {
    hat: '#8a57c4',
    brim: '#603792',
    coat: '#c9a03a',
    y: 5,
    tool: `
    22223
    22223
    22223
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..
    ..1..`,
  },
};

export const GNOME_SPRITES = Object.fromEntries(
  Object.entries(JOB_LOOKS).map(([job, { hat, brim, coat, y, tool }]) => [
    job,
    overlay(gnome(job, hat, brim, coat), pixelArt('tool', TOOL, tool), 11, y),
  ])
) as Record<JobId, PlantSpriteDef>;

export const IDLE_GNOME = gnome('Idle gnome', '#b8483c', '#8a2f26', '#6b8ab0');

export const SLEEPING_GNOME = pixelArt(
  'Sleeping gnome',
  {
    h: '#d43d2f',
    H: '#a02a20',
    f: '#f0c09a',
    p: '#e08f74',
    e: '#2b2320',
    w: '#f4f1ea',
    c: '#5b7ab8',
    C: '#48629a',
    b: '#4a2f1a',
    z: '#8d9aa6',
    g: '#62a645',
    d: '#3f7a32',
  },
  `
  ..........zzz...........
  ............z...........
  ...........z............
  ..........zzz...........
  ........................
  .........p..............
  ......hHfffww...........
  ....hhhHfefwwwccccc.....
  ..hhhhhHfffwwcccccccc...
  hhhhhhhHfefwwccccccccbb.
  ..hhhhhHfffwwCCCCCCCCbbb
  .g.g.ggdgg.ggdg.ggdg.gg.`
);

const WOOD = { t: '#a87343', u: '#6b4528', U: '#4a2f1a' };
const ROOF = { r: '#c8452f', R: '#8f2c1e' };
const STONE = { s: '#a9b0b5', S: '#7b848b' };
const LEAF = { g: '#62a645', d: '#3f7a32', l: '#9bd06c' };

export const BUILDING_SPRITES: Record<BuildingId, PlantSpriteDef> = {
  leafTent: pixelArt(
    'Leaf Tent',
    { ...LEAF, ...WOOD },
    `
    .......d........
    ......ggl.......
    ......dgl.......
    .....ggglg......
    .....dgglg......
    ....gggllgg.....
    ....dgggldg.....
    ...gggggllgg....
    ...dgggUUlgd....
    ..ggggUUUUlgg...
    ..dgggUuuUdgd...
    .ggggUUuuUUggg..
    .dgggUuuuuUdgd..
    .ggggUuuuuUgggg.
    ddddUUuuuuUUdddd
    ...d........d...`
  ),
  gnomeHut: pixelArt(
    'Gnome Hut',
    { ...ROOF, ...WOOD, ...STONE, w: '#f3e3c2', b: '#8ccbe8', y: '#e8c04a' },
    `
    .....SS.........
    .....SS..r......
    .....SSrrr......
    ....rrrrrrr.....
    ...rrrrrrrrr....
    ..rrRrrrrrRrr...
    .rrrrrRrrrrrrr..
    RRRRRRRRRRRRRRR.
    ..wwwwwwwwwww...
    ..wbbwwuuuwww...
    ..wbbwuuuuuww...
    ..wwwwuuuuuww...
    ..wwwwuuuyuww...
    ..wwwwuuuuuww...
    ..wwwwuuuuuww...
    .sSsSsSsSsSsSs..`
  ),
  toadstoolCottage: pixelArt(
    'Toadstool Cottage',
    {
      ...LEAF,
      ...WOOD,
      r: '#d43d2f',
      R: '#a02a20',
      w: '#fff6ea',
      c: '#ecdcc0',
      b: '#ffd36b',
      y: '#e8c04a',
    },
    `
    .....rrrrrr.....
    ...rrrwwrrrrr...
    ..rrrrwwrrrwrr..
    .rrwrrrrrrrrrrr.
    .rrrrrrrwwrrrrr.
    rrrrrrrrwwrrrwrr
    rwwrrrrrrrrrrwrr
    RRRRRRRRRRRRRRRR
    ...ccccccccccc..
    ...cccccccccc...
    ...cbbccuuucc...
    ...cbbccuuucc...
    ...cccccuyucc...
    ..ccccccuuuccc..
    ..ccccccuuuccc..
    .gg.g.gg.g.g.gg.`
  ),
  burrowHouse: pixelArt(
    'Burrow House',
    { ...LEAF, ...WOOD, ...STONE, b: '#ffd36b', y: '#e8c04a' },
    `
    ..........SS....
    ..........SS....
    .....gggggSS....
    ...ggglggggggg..
    ..gglgggggglggg.
    .gggggttttggggg.
    .glggtuuuutgglgg
    ggggtuuuuuutbbgg
    ggggtuuuuuutbbgg
    glggtuuuuyutgggg
    ggggtuuuuuutgglg
    dgggtuuuuuutggdd
    ddggtuuuuuutgddd
    dddddsssssssdddd
    mmmmmmsSsSmmmmmm
    .nnnnnnnnnnnnnn.`
  ),
  // A hanging feeder for passing butterflies.
  crystalVault: pixelArt(
    'Nectar Feeder',
    {
      ...ROOF,
      ...WOOD,
      ...STONE,
      o: '#f0901e',
      y: '#ffce5c',
      w: '#ffe9a8',
    },
    `
    .......uu.......
    ......u..u......
    ......uuuu......
    .....ssssss.....
    .....oyyooo.....
    .....oywooo.....
    .....oywooo.....
    .....oyyooo.....
    .....oooooo.....
    .....oooooo.....
    .....SSSSSS.....
    ...rrrrrrrrrr...
    ..rywrrywrrywr..
    ...RRRRRRRRRR...
    .......uu.......
    .......uu.......`
  ),
  springWell: pixelArt(
    'Spring Well',
    { ...ROOF, ...WOOD, ...STONE, ...LEAF, b: '#3d9be0', v: '#d9c6a0' },
    `
    .......RR.......
    .....rrrrrr.....
    ...rrrrrrrrrr...
    ..rrrrrrrrrrrr..
    .RRRRRRRRRRRRRR.
    ...u...v....u...
    ...u...v....u...
    ...u..ttt...u...
    ...u..tut...u...
    ..SSSSSSSSSSSS..
    ..sbbbbbbbbbbs..
    ..SssSssSssSss..
    ..sSssSssSssSs..
    ..SssSssSssSss..
    ..sSssSssSssSs..
    .gg.SSSSSSSS.gg.`
  ),
  compostBin: pixelArt(
    'Compost Bin',
    { ...LEAF, ...WOOD, o: '#d9792b' },
    `
    ................
    .......g........
    ....l.ggo.......
    ...gmgmmgmol....
    ..mnomgmnmmgm...
    .mmgmnmmomnmmm..
    .tttttttttttttt.
    .utnnnnnnnnnnut.
    .tttttttttttttt.
    .uttttttttttttu.
    .unnnnnnnnnnnnu.
    .tttttttttttttt.
    .uttttttttttttu.
    .unnnnnnnnnnnnu.
    .tttttttttttttt.
    .uu..........uu.`
  ),
  leafSilo: pixelArt(
    'Leaf-Litter Silo',
    { ...ROOF, ...WOOD, ...LEAF, o: '#e8a03a' },
    `
    ......rrrr......
    ....rrrrrrrr....
    ...rrrrrrrrrr...
    ...RRRRRRRRRR...
    ...tttttttttt...
    ...ttttootttt...
    ...tttoooottt...
    ...ttoooooott...
    ...tttoooottt...
    ...ttttuutttt...
    ...uuuuuuuuuu...
    ...tttttttttt...
    ...tttUUUUttt...
    ...tttUUUUttt...
    ...tttUUUUttt...
    .gg.gg.gg.gg.gg.`
  ),
  waterTrough: pixelArt(
    'Water Trough',
    { ...WOOD, ...STONE, b: '#3d9be0', w: '#cfeaff' },
    `
    ................
    ................
    ...SS...........
    ...SSSSS........
    ...SS..S........
    ...SS..b........
    ...SS..b........
    .ubbbbbwbbbbbbu.
    .tbbwbbbbbwbbbt.
    .tttttttttttttt.
    .uttttttttttttu.
    .tttttttttttttt.
    ..uuuuuuuuuuuu..
    ..tt........tt..
    ..tt........tt..
    ..uu........uu..`
  ),
  rainBarrel: pixelArt(
    'Rain Barrel',
    { ...WOOD, ...STONE, ...LEAF, b: '#3d9be0', w: '#cfeaff' },
    `
    SSSS............
    ...SSSS.........
    ......S.........
    ......b.........
    ...uuubuuuuuu...
    ..ubbbwbbbbbbu..
    ..tuuuuuuuuuut..
    ..tutttutttutt..
    ..SSSSSSSSSSSS..
    ..tutttutttutt..
    ..tutttutttutt..
    ..tutttutttutt..
    ..SSSSSSSSSSSS..
    ..tutttutttutt..
    ...uuuuuuuuuu...
    .gg..........gg.`
  ),
  mushroomBasket: pixelArt(
    'Mushroom Basket',
    { ...WOOD, r: '#d43d2f', w: '#fff6ea', o: '#d9a05a', c: '#ecdcc0' },
    `
    ................
    .....tttttt.....
    ....t......t....
    ...t........t...
    ...t.rrr....t...
    ..t.rwrrr.oo.t..
    ..trrrrwroooot..
    ..t..cc.oooooo..
    ..t..cc...cc.t..
    .tttttttttttttt.
    .utututututututu
    .tututututututut
    ..utututututut..
    ..tututututut...
    ...uuuuuuuuuu...
    ................`
  ),
  rootCellar: pixelArt(
    'Root Cellar',
    { ...WOOD, ...STONE, ...LEAF, y: '#e8c04a' },
    `
    ................
    ................
    .....gggggg.....
    ...ggglggggggg..
    ..gglggggggglgg.
    .ggSsSsSsSsSsgg.
    .gSttttUUttttSg.
    ggsttttUUttttsgg
    ggStuttUUttutSgg
    ggstuttUUttutsgl
    gdSttytUUtyttSgg
    ddsttttUUttttsdg
    ddSttttUUttttSdd
    ddsuuuuUUuuuusdd
    mmSsSsSsSsSsSsmm
    .nnnnnnnnnnnnnn.`
  ),
  materialShed: pixelArt(
    'Material Shed',
    { ...WOOD, ...ROOF, ...LEAF, o: '#e8a03a' },
    `
    ................
    .......RR.......
    .....RRrrRR.....
    ...RRrrrrrrRR...
    .RRrrrrrrrrrrRR.
    RRRRRRRRRRRRRRRR
    .tttttttttttttt.
    .tutttuuuuttutt.
    .tuttuUUUUuttut.
    .tuttuUUUUuttut.
    .tuttuUooUuttut.
    .tuttuUooUuttut.
    .tuttuooooutttt.
    .tttttoooottttt.
    .gg.g......g.gg.
    ................`
  ),
  gemWorkshop: pixelArt(
    'Amber Workshop',
    {
      ...WOOD,
      ...STONE,
      ...LEAF,
      p: '#7a62b8',
      P: '#523f86',
      w: '#efe0c4',
      o: '#f0901e',
      O: '#ffce5c',
      y: '#e8c04a',
    },
    `
    ...........SS...
    .......p...SS...
    .....ppppp.SS...
    ...ppppppppSS...
    ..pppppppppppp..
    .PPPPPPPPPPPPPP.
    ..wwwwwwwwwwww..
    ..wwwoowwuuuww..
    ..wwoOoowuuuww..
    ..woOOooouuuww..
    ..wwoooowuyuww..
    ..wwwoowwuuuww..
    ..wwwwwwwuuuww..
    ..wwwwwwwuuuww..
    .sSsSsSsSsSsSsS.
    .gg..........gg.`
  ),
  // A little glasshouse full of seedlings.
  pottingShed: pixelArt(
    'Potting Shed',
    { ...WOOD, ...LEAF, w: '#f4f7f2', a: '#a9dbe8', r: '#cc6b3d' },
    `
    .......ww.......
    .....wwaaww.....
    ...wwaawwaaww...
    ..waaaawwaaaaw..
    .wwwwwwwwwwwwww.
    ..waaawaawaaaw..
    ..waaawaawaaaw..
    ..wagawaawalaw..
    ..wglgwaawglgw..
    ..wadawaawadaw..
    ..wrrrwaawrrrw..
    ..wrrrwaawrrrw..
    ..wwwwwaawwwww..
    ..tttttuuttttt..
    ..uuuuuuuuuuuu..
    ................`
  ),
  potteryKiln: pixelArt(
    'Pottery Kiln',
    {
      ...STONE,
      r: '#b85a3a',
      R: '#8a3c22',
      k: '#b9bfc4',
      u: '#3a1d10',
      o: '#ff8a1f',
      y: '#ffd84a',
    },
    `
    ........k.......
    .......k.k......
    .......k........
    ......RRR.......
    ......rrr.......
    .....rRrrr......
    ....rrrrRrr.....
    ...rRrrrrrRr....
    ..rrrrRrrRrrr...
    ..rRrrrrrrrRr...
    ..rrruuuuurrr...
    ..rRuooyoouRr...
    ..rruoyyyourr...
    ..rRuoyyyouRr...
    .sSsSsSsSsSsSs..
    .SsSsSsSsSsSsS..`
  ),
};
