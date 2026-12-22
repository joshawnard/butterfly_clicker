// Original pixel art for the Shrine: a 16×16 portrait of each deity and a
// 24×24 drawing of each wonder. Same format as plantSprites.ts: `.` is
// transparent, other characters are palette keys (m and n are SOIL).

import type { DeityId } from './deities';
import type { PlantSpriteDef } from './plantSprites';

export const DEITY_SPRITES: Record<DeityId, PlantSpriteDef> = {
  sun: {
    name: 'Aurelia, the Sun Moth',
    palette: {
      y: '#f5c842',
      o: '#e08a1e',
      r: '#fff1a8',
      b: '#5a3a1a',
      e: '#2a1a0a',
      w: '#fffbe6',
    },
    rows: [
      'r......rr......r',
      '.r....b..b....r.',
      '......b..b......',
      '.yyy...bb...yyy.',
      'yyyyy.ebbe.yyyyy',
      'yywyyy.bb.yyywyy',
      'yyyyyyybbyyyyyyy',
      '.yyyyyybbyyyyyy.',
      '..yoyyybbyyyoy..',
      '..yyyy.bb.yyyy..',
      '.yywyy.bb.yywyy.',
      '.yyyyy.bb.yyyyy.',
      '..yyy..bb..yyy..',
      '.......bb.......',
      'r..............r',
      '...r........r...',
    ],
  },
  water: {
    name: 'Rillwen, the Rain Heron',
    palette: {
      g: '#8fa8c0',
      G: '#5f7a94',
      w: '#eef3f7',
      k: '#2b3440',
      y: '#e8b33a',
      d: '#5ab0e8',
      l: '#3f86c4',
    },
    rows: [
      '..d.........d...',
      '......kkk.......',
      '.d...wwwk.......',
      '....wwkwwyyyy...',
      '.....www....d...',
      '......ww........',
      '......ww...d....',
      '.....gww........',
      '....gggwg.......',
      '...ggggggg..d...',
      '..GgggggggG.....',
      '...GGgggGG......',
      '.....y..y.......',
      '.....y..y..d....',
      '..lllyllyllll...',
      '.llllllllllllll.',
    ],
  },
  earth: {
    name: 'Old Mother Loam, the Great Earthworm',
    palette: {
      p: '#d98a8a',
      P: '#b86464',
      e: '#2a1a10',
      f: '#f2d24b',
      F: '#e86a9a',
      s: '#5f9a3a',
    },
    rows: [
      '................',
      '..F.F...........',
      '..FfF....pppp...',
      '...F....pppppp..',
      '...s...ppeppepp.',
      '...s...pppppppp.',
      '...s...ppPPPPpp.',
      '..ss...Pppppppp.',
      '...s....pppppP..',
      '...s.....pppP...',
      '...s....Pppp....',
      '...s...Pppp.....',
      'nmmmmmmPppmmmmmn',
      'mmnmmmmmmmmnmmmm',
      'mmmmmnmmmmmmmnmm',
      'nmmmmmmmmnmmmmmm',
    ],
  },
  fungi: {
    name: 'Sporrick, the Toadstool King',
    palette: {
      r: '#d23c2e',
      R: '#9a2a20',
      w: '#fff6e8',
      s: '#efe0c4',
      S: '#c9b38f',
      e: '#2a1a10',
      y: '#f2c335',
      g: '#6a9a3f',
      h: '#45722c',
    },
    rows: [
      '......y.y.y.....',
      '......yyyyy.....',
      '....rrrrrrrrr...',
      '..rrwrrrrrwrrr..',
      '.rrrrrrwwrrrrrr.',
      '.rwwrrrrrrrrwwr.',
      'RRrrrrrwrrrrrrRR',
      '.RRRRRRRRRRRRRR.',
      '....ssssssss....',
      '....sesssses....',
      '....ssssssss....',
      '....gsggggsg....',
      '....ggghhggg....',
      '.....ghhggh.....',
      '.....SssssS.....',
      '....SSssssSS....',
    ],
  },
};

/** The portrait without its backdrop: `hide` lists the palette keys to drop. */
const standing = (
  def: PlantSpriteDef,
  hide: string,
  from: number,
  to: number
): PlantSpriteDef => ({
  ...def,
  rows: def.rows
    .slice(from, to)
    .map((row) =>
      [...row].map((ch) => (hide.includes(ch) ? '.' : ch)).join('')
    ),
});

/** The deities as they stand (or hover) in the Flower Garden. */
export const GARDEN_DEITIES: Record<DeityId, PlantSpriteDef> = {
  sun: standing(DEITY_SPRITES.sun, 'r', 1, 14),
  water: standing(DEITY_SPRITES.water, 'd', 1, 16),
  earth: {
    ...DEITY_SPRITES.earth,
    rows: [
      ...DEITY_SPRITES.earth.rows.slice(1, 12),
      '..mmnmmPppmmnm..',
      '.mnmmmmmmmnmmmm.',
    ],
  },
  fungi: DEITY_SPRITES.fungi,
};

/** Wonders are drawn bigger than portraits, and rise row by row as built. */
export const WONDER_SPRITE_SIZE = 24;

export const WONDER_SPRITES: Record<DeityId, PlantSpriteDef> = {
  sun: {
    name: 'Sunstone Spire',
    palette: {
      y: '#f5c842',
      o: '#e08a1e',
      c: '#b98cf0',
      C: '#7d55c7',
      l: '#e6d6ff',
      s: '#b8b0a0',
      S: '#837a6c',
      g: '#6a9a3f',
    },
    rows: [
      '..........y..y..........',
      '.....y....yyyy....y.....',
      '......y.yyyyyyyy.y......',
      '.........yyooyy.........',
      '....yy..yyooooyy..yy....',
      '.........yyooyy.........',
      '......y.yyyyyyyy.y......',
      '.....y....yyyy....y.....',
      '...........ll...........',
      '..........lccl..........',
      '..........lccl..........',
      '.........lccccl.........',
      '.........lcCCcl.........',
      '........lccCCccl........',
      '........lccCCccl........',
      '.......lcccCCcccl.......',
      '.......lccCCCCccl.......',
      '......lcccCCCCcccl......',
      '......lccCCCCCCccl......',
      '....ssssssssssssssss....',
      '....sSsssSssssSsssSs....',
      '...ssssssssssssssssss...',
      '..gSssSsssSssSsssSssSg..',
      'gggggggggggggggggggggggg',
    ],
  },
  water: {
    name: 'Moonwell Aqueduct',
    palette: {
      s: '#c8c0b0',
      S: '#8f8676',
      d: '#5ab0e8',
      D: '#3f86c4',
      m: '#f3efd0',
      g: '#6a9a3f',
      h: '#45722c',
    },
    rows: [
      '........................',
      '..........mmmm..........',
      '.........mmmmmm.........',
      '.........mmmmmm.........',
      '..........mmmm..........',
      '........................',
      '........................',
      'ssssssssssssssssssssssss',
      'dDdddDdddDddddDdddDdddDd',
      'SSSSSSSSSSSSSSSSSSSSSSSS',
      'sss..ssss..ss..ssss..sss',
      'ss....ss...ss...ss....ss',
      'ss....ss...ss...ss....ss',
      'ss....ss...ss...ss....ss',
      'Ss....Ss...SS...sS....sS',
      'Ss....Ss...SS...sS....sS',
      'Ss....Ss...SS...sS....sS',
      'SS....SS...SS...SS....SS',
      'SSddddSSdddSSdddSSddddSS',
      'SSdDddSSdDdSSdDdSSddDdSS',
      'gSSSSSSSSSSSSSSSSSSSSSSg',
      'ggSssssssssssssssssssSgg',
      'gggggggggggggggggggggggg',
      'hghgghghgghgghgghghgghgh',
    ],
  },
  earth: {
    name: 'Great Wormery Mound',
    palette: {
      e: '#8a5a32',
      E: '#6b4426',
      t: '#2a1a10',
      p: '#d98a8a',
      f: '#f2d24b',
      F: '#e86a9a',
      s: '#5f9a3a',
      g: '#6a9a3f',
      h: '#45722c',
    },
    rows: [
      '........................',
      '..........FffF..........',
      '...........ss...........',
      '...........ss...........',
      '.........eeeeee.........',
      '........eeeeeeee........',
      '.......eeteeeetee.......',
      '.......eeeeeeeeee.......',
      '......EEEEEEEEEEEE......',
      '.....eeeeeeeeeeeeee.....',
      '....eepeeeeeeeeeepee....',
      '....eeeetteeeetteeee....',
      '...EEEEEEEEEEEEEEEEEE...',
      '..eeeeeeeeeeeeeeeeeeee..',
      '..etteeeefeeeefeeeette..',
      '.eeeeeeeeseeeeseeeeeeee.',
      '.EEEEEEEEEEEEEEEEEEEEEE.',
      'eeeeeeeeeeeeeeeeeeeeeeee',
      'eeteeeepeeeeeeeepeeeetee',
      'eeeeeeeeeeetteeeeeeeeeee',
      'EEEEEEEEEEEEEEEEEEEEEEEE',
      'gggggggggggggggggggggggg',
      'hgghgghgghgggghgghgghggh',
      'mmmmmmmmmmmmmmmmmmmmmmmm',
    ],
  },
  fungi: {
    name: 'Fairy Ring Cathedral',
    palette: {
      r: '#d23c2e',
      R: '#9a2a20',
      w: '#fff6e8',
      s: '#efe0c4',
      S: '#c9b38f',
      k: '#5a3a1a',
      y: '#f2c335',
      g: '#6a9a3f',
      h: '#45722c',
    },
    rows: [
      '...........yy...........',
      '...........rr...........',
      '..........rrrr..........',
      '.........rrrrrr.........',
      '........rrwrrwrr........',
      '.......rrrrrrrrrr.......',
      '.....rrwrrrrrrrrwrr.....',
      '...rrrrrrrwrrwrrrrrrr...',
      '.rrwrrrrrrrrrrrrrrrrwrr.',
      'RRRRRRRRRRRRRRRRRRRRRRRR',
      '........SSssssSS........',
      '........SssssssS........',
      '........SsyssysS........',
      '........SssssssS........',
      '........SssssssS........',
      '........SsyssysS........',
      '........SssssssS........',
      '.......SSssssssSS.......',
      '.......SssskksssS.......',
      '.rr....SssskksssS....rr.',
      'rwrr...SssskksssS...rrwr',
      '.ss..gggggggggggggg..ss.',
      'gggggggggggggggggggggggg',
      'hgghgghgghgggghgghgghggh',
    ],
  },
};

/** Scaffolding for rows not built yet: pale ghost and wooden poles. */
const GHOST = '~';
const POLE = '|';
const SCAFFOLD = { [GHOST]: 'rgba(160, 140, 110, 0.28)', [POLE]: '#a07a4a' };

/**
 * The wonder drawn so far: `built` of its rows, counted from the bottom,
 * show in full; the rest is a pale outline with scaffolding poles.
 */
export const partialWonder = (
  def: PlantSpriteDef,
  built: number
): PlantSpriteDef => {
  const size = def.rows.length;
  const firstBuilt = size - built;
  return {
    name: def.name,
    palette: { ...def.palette, ...SCAFFOLD },
    rows: def.rows.map((row, y) =>
      y >= firstBuilt
        ? row
        : [...row]
            .map((ch, x) => (ch === '.' ? '.' : x % 6 === 2 ? POLE : GHOST))
            .join('')
    ),
  };
};
