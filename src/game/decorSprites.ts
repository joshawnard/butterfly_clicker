// Original pixel art for what turns up among the flowers: sunning boulders,
// and the upgrades that belong in a garden. Lit from the upper left, with no
// drawn outlines.

import type { UpgradeId } from './config';
import { pixelArt } from './pixelArt';
import type { PlantSpriteDef } from './plantSprites';

const STONE = {
  a: '#d9d3c4',
  b: '#bdb5a6',
  c: '#9c9488',
  d: '#7b746d',
  m: '#8fb04e',
  n: '#6d9040',
};
const WOOD = { t: '#a9774a', u: '#8a5d38', v: '#6a4528' };
const CLAY = { p: '#e59a6a', q: '#cf7a4c', r: '#a95a38' };

/** Boulders for butterflies to sun themselves on, flat on top. */
export const BOULDERS: PlantSpriteDef[] = [
  pixelArt(
    'Flat boulder',
    STONE,
    `
    .....aaaaaaaaa......
    ..aaaaaaaaabbbbbb...
    .aaaabbbbbbbbbbbbbc.
    aabbbbbbbcbbbbbbcccc
    abbbbbbccbbbbbccccdd
    bbbcbbbbbbbccccccddd
    mbbbbbbccccccccddddd
    mmbbccccccccdddddddn
    .mmmccccddddddddnnn.`
  ),
  pixelArt(
    'Round boulder',
    STONE,
    `
    ....aaaaaa......
    ..aaaaabbbbbb...
    .aaabbbbbbbbbcc.
    aabbbbcbbbbbcccc
    abbbbbbbbbccccdd
    abbbbbbbccccccdd
    bbbcbbccccccdddd
    bbbbccccccdddddd
    mmbcccccddddddnn
    .mmmccddddddnnn.`
  ),
  pixelArt(
    'Pair of boulders',
    STONE,
    `
    ...aaaaaaa............
    .aaaabbbbbbb..........
    aaabbbbbbbbbcc........
    aabbbcbbbbcccc.aaaa...
    abbbbbbbccccdaaaabbbb.
    abbbbccccccddaabbbbbcc
    bbbcccccccdddabbbbcccd
    mbccccccddddmbbccccddd
    .mmmccdddddnnmmcccdnn.`
  ),
];

/** How each garden upgrade looks once you own it. */
export const UPGRADE_DECOR = {
  puddlingDishes: pixelArt(
    'Puddling dish',
    { ...CLAY, w: '#a9dcf2', x: '#6db9e2', y: '#3f8fc4', s: '#d9c08a' },
    `
    ...pppppppppppp...
    .ppwwxxxxxxxxxxqq.
    ppwwxxxssxxxxyyyqq
    pqxxxxssssxxyyyyqr
    .qqqxxxxxxyyyyqrr.
    ..qqqqqqqqqqrrrr..
    ....qqqqqrrrrr....`
  ),
  prismLanterns: pixelArt(
    'Amber lantern',
    { ...WOOD, g: '#ffe9a0', h: '#ffc94a', i: '#ef9a2a' },
    `
    ..tttttu...
    ..t...uu...
    ..t..tuuu..
    ..t..ghhi..
    ..t.gghhii.
    ..t.ghhhii.
    ..t.ghhhii.
    ..t..hhii..
    ..t..uuvv..
    ..t........
    .tu........
    .tu........
    .tu........
    .tu........
    .tu........
    .uv........`
  ),
  sunCatchers: pixelArt(
    'Sun catcher',
    { ...WOOD, c: '#a8e4f0', e: '#f59ac0', f: '#ffd86a', l: '#b99af0' },
    `
    ...tttttu..
    ..tu....u..
    .tu.....u..
    .tu....ccc.
    .tu...ccfcc
    .tu...cfffe
    .tu...llfee
    .tu....lee.
    .tu.....l..
    .tu....f.c.
    .tu......e.
    .tu........
    .tu........
    .tu........
    .uv........`
  ),
  raisedBeds: pixelArt(
    'Raised bed',
    {
      ...WOOD,
      g: '#8ccc4e',
      h: '#5fa63a',
      j: '#3f8038',
      o: '#6b4426',
      f: '#ff9ab8',
      y: '#ffd45a',
    },
    `
    ...g....f....g.....
    ..ggh..fyf..ggh.f..
    .gghhj..h..gghhjfyf
    ..ghj.g.hg..ghj..h.
    .oohooohhoooohooho.
    tttttttttttttttttuu
    ttttttuttttttttuuuu
    uuuuuuuuuuuuuuuuvvv
    ttttttttttuttttuuuu
    uuuuuuuuuuuuuuvvvvv`
  ),
  seedlingPots: pixelArt(
    'Seedling pots',
    { ...CLAY, g: '#9ad85a', h: '#5fa63a' },
    `
    ..g..g.........g..
    ..gghg....g.g..gh.
    ...gh.....ggh.gh..
    ...h.......h...h..
    .pppppq..pppq.pppq
    .ppqqqr..pqqr.pqqr
    ..pqqr...pqqr.pqqr
    ..pqqr....qr...qr.
    ..qqrr....qr...qr.`
  ),
  keenEyes: pixelArt(
    'Spyglass',
    { ...WOOD, g: '#ffe08a', h: '#e0a83c', i: '#a87428', c: '#bfe8f5' },
    `
    ..........hcc.
    ........ghhcci
    ......gghhhii.
    ....gghhiii...
    ..gghhii......
    .ghhiit.......
    .hii.ttu......
    ....t.t.u.....
    ....t.t.u.....
    ...t..t..u....
    ...t..t..u....
    ..t...u...v...
    ..t...u...v...`
  ),
  deepWells: pixelArt(
    'Garden well',
    {
      ...STONE,
      ...WOOD,
      x: '#6db9e2',
      y: '#3f8fc4',
      e: '#d2694a',
      f: '#a84a36',
    },
    `
    ......eeeeef......
    ...eeeeeeefffff...
    .eeeeeeeefffffffff
    ..tu...t......uv..
    ..tu...t......uv..
    ..tu..ttu.....uv..
    ..tu..tuu.....uv..
    .aaaaaaaaaabbbbbb.
    aaxxxxxxxxyyyyyybc
    .aabbbbabbbbbcccc.
    .abbbcbbbbcbbcccd.
    .bbbbbbbcccccccdd.
    .bcbbbcccccdccddd.
    .mbbccccccdddddnn.`
  ),
} satisfies Partial<Record<UpgradeId, PlantSpriteDef>>;
export type DecorUpgrade = keyof typeof UPGRADE_DECOR;
export const DECOR_UPGRADES = Object.keys(UPGRADE_DECOR) as DecorUpgrade[];
