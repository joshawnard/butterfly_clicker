// Original pixel-art host plants, one per plot.
//
// Unlike the butterflies, plants aren't symmetrical, so each sprite is
// 16 full rows of 16 characters. `.` is transparent; every other character
// is a key into the sprite's palette merged over SOIL, so every plant can
// stand on the same mound of earth.

import type { PlotId } from './config';

export const PLANT_SPRITE_SIZE = 16;

export interface PlantSpriteDef {
  /** What the sprite shows, for alt text and debugging. */
  name: string;
  palette: Readonly<Record<string, string>>;
  rows: readonly string[];
}

/** Shared soil colours: m is earth, n its shadow. */
export const SOIL: Readonly<Record<string, string>> = {
  m: '#8a5d38',
  n: '#5e3d22',
};

export const LEAF = {
  k: '#2c4f24',
  d: '#3f7a32',
  g: '#62a645',
  l: '#9bd06c',
};

const BARK = { t: '#6b4528', u: '#4a2f1a' };

export const PLANT_SPRITES: Record<PlotId, PlantSpriteDef> = {
  // A round head of pale leaves with light veins.
  cabbage: {
    name: 'Cabbage',
    palette: { ...LEAF, l: '#b5df86', v: '#e2f4c4' },
    rows: [
      '................',
      '................',
      '................',
      '......kkkk......',
      '....kkgllgkk....',
      '...kgllvvllgk...',
      '..kgllvllvllgk..',
      '..kdlvllllvldk..',
      '.kdglllvvlllgdk.',
      '.kdgglvllvlggdk.',
      '.kddgglllgggddk.',
      '..kdddgggggddk..',
      '...kkdddddddk...',
      '....kkkkkkkk....',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // Three round leaflets and a white pom-pom flower.
  clover: {
    name: 'White clover',
    palette: {
      ...LEAF,
      w: '#f7f5ec',
      p: '#e3c6d8',
      o: '#a8949f',
      v: '#c9e8a8',
    },
    rows: [
      '.........oo.....',
      '........owpwo...',
      '........wpwwo...',
      '.........ooo....',
      '..........d.....',
      '..kk..kk..d.....',
      '.kggkkggk.d.....',
      '.kgvgggvk.d.....',
      '..kggggk..d.kk..',
      '.kgg.dggk.dkggk.',
      '.kgvgdgvk.kgvgk.',
      '..kkddkk..kggk..',
      '.....d.....dk...',
      '.....d.....d....',
      '...nmmmmmmmmmn..',
      '..nnnnnnnnnnnnn.',
    ],
  },

  // A spiky purple flower head on a green cup, spiny leaves below.
  thistle: {
    name: 'Thistle',
    palette: { ...LEAF, p: '#b24fc0', q: '#e07fe6', r: '#7a2d86' },
    rows: [
      '.....q.q.q......',
      '....qpqpqpq.....',
      '....pprpprp.....',
      '.....pprpp......',
      '....kgdgdgk.....',
      '....kdgdgdk.....',
      '.....kgdgk......',
      '.......d........',
      '.l.....d.....l..',
      '.gl...gdg...lg..',
      '..gdl.gdg.ldg...',
      '...gddgdgddg....',
      '....gddddgg.....',
      '.......d........',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // An upright stem with paired, toothed leaves and dangling flower tassels.
  nettle: {
    name: 'Stinging nettle',
    palette: { ...LEAF, f: '#b8c98a' },
    rows: [
      '.......kk.......',
      '......kggk......',
      '.....f.dd.f.....',
      '....kgfddfgk....',
      '...kggg.dgggk...',
      '....kgfddfgk....',
      '...kggg.dgggk...',
      '..kgggf.d.fgggk.',
      '...kkk..d..kkk..',
      '..kgggf.d.fgggk.',
      '.kggggg.dggggk..',
      '..kkk...d..kkk..',
      '........d.......',
      '........d.......',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // Feathery fronds under a flat yellow flower umbel.
  fennel: {
    name: 'Fennel',
    palette: { ...LEAF, y: '#f2d23c', o: '#c9a21a', l: '#b7d96a' },
    rows: [
      '...y.y.y.y.y....',
      '...yoyoyoyoy....',
      '....yyyyyyy.....',
      '....d.d.d.d.....',
      '.....ddddd......',
      '..l...ddd...l...',
      '.l.l...d...l.l..',
      '..l.l..d..l.l...',
      '.l.l.l.d.l.l.l..',
      '..l.l.ldl.l.l...',
      '...l.lgdgl.l....',
      '.....lgdgl......',
      '.......d........',
      '.......d........',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // A small tree with dark red cherries hanging in its canopy.
  blackCherry: {
    name: 'Black cherry',
    palette: { ...LEAF, ...BARK, r: '#7a1530', h: '#b8324f' },
    rows: [
      '.....kkkkkk.....',
      '...kkggllggkk...',
      '..kgglllgggggk..',
      '.kgglggrgglggdk.',
      '.kggggrhggggrdk.',
      '.kdggggggggrhdk.',
      '..kdgrggggdddk..',
      '..kddrhgdddddk..',
      '...kkddddddkk...',
      '.....kkttkk.....',
      '.......tu.......',
      '.......tu.......',
      '......ttuu......',
      '.....tt..uu.....',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // Long drooping strands falling from a crown.
  willow: {
    name: 'Willow',
    palette: { ...LEAF, ...BARK, l: '#b9d97a' },
    rows: [
      '.....kkkkkk.....',
      '...kkgggglgkk...',
      '..kgglgdgggglk..',
      '.kglg.gtd.gglgk.',
      '.gl.g..tu..g.lg.',
      '.l.g.l.tu.l.g.l.',
      '.g.l.g.tu.g.l.g.',
      '.l.g.l.tu.l.g.l.',
      '.g.l...tu...l.g.',
      '.l.g...tu...g.l.',
      '...l...tu...l...',
      '.......tu.......',
      '......ttuu......',
      '.....tt..uu.....',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // Heart-shaped leaves and a five-petalled purple flower.
  violet: {
    name: 'Common violet',
    palette: {
      ...LEAF,
      p: '#7b4cc4',
      q: '#a983e8',
      w: '#f4eefc',
      y: '#f0c93a',
    },
    rows: [
      '................',
      '....qq..........',
      '...qppq.qq......',
      '....qppqppq.....',
      '...qpppywppq....',
      '..qpppwyypq.....',
      '...qqpppqq......',
      '.....qppq.......',
      '......d.........',
      '..kk..d...kk....',
      '.kggkkd..kggk...',
      '.kgggk.d.kgggk..',
      '..kgk..dkgggk...',
      '...k...d.kgk....',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // Broad paired leaves and a round cluster of pink flowers.
  milkweed: {
    name: 'Milkweed',
    palette: { ...LEAF, p: '#e07aa6', q: '#f6b6cf', r: '#b84a7c' },
    rows: [
      '.....qqpqq......',
      '....qpqpqpq.....',
      '....pqprpqp.....',
      '....qpqpqpq.....',
      '.....pqrqp......',
      '.......d........',
      '..kkk..d..kkk...',
      '.kgggk.d.kgggk..',
      '.kglggkdkgglgk..',
      '..kgggddddgggk..',
      '...kk..d...kk...',
      '..kgggkdkgggk...',
      '...kkk.d.kkk....',
      '.......d........',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // A rounded shrub of oval leaves with bright red berries.
  spicebush: {
    name: 'Spicebush',
    palette: { ...LEAF, ...BARK, r: '#d42a2a', h: '#ff6a55' },
    rows: [
      '................',
      '.....kkkkkk.....',
      '...kkgglgggkk...',
      '..kgglggggrgk...',
      '.kgggggrhgggdk..',
      '.kgrggggrgggdk..',
      '.kgrhgglggrhdk..',
      '.kdgggggggrddk..',
      '..kddgrggddddk..',
      '...kkdddddkkk...',
      '......tutu......',
      '.....tu..tu.....',
      '.....t....u.....',
      '................',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // A twining vine with a heart leaf and a curved pipe-shaped flower.
  pipevine: {
    name: "Dutchman's pipe",
    palette: { ...LEAF, ...BARK, p: '#6b3a52', q: '#a8708a', y: '#e7d39a' },
    rows: [
      '..........tt....',
      '.........t..t...',
      '...kkk...t......',
      '..kgggk..t......',
      '.kggglgk.t.qq...',
      '.kgggggk.tqppq..',
      '..kgggk..qp..pq.',
      '...kgk..tp.yy.p.',
      '....k...tp.yyp..',
      '........t.ppp...',
      '.......t........',
      '......tt..kkk...',
      '.......t.kgggk..',
      '.......t..kgk...',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // A thorny stem with compound leaves and red-black fruit clusters.
  pricklyAsh: {
    name: 'Prickly ash',
    palette: { ...LEAF, ...BARK, r: '#a32424', b: '#1e1a1a', s: '#d9c7a8' },
    rows: [
      '.....g.g.g......',
      '....gkgkgkg.....',
      '.....gdgdg......',
      '..g.g.rbr.g.g...',
      '.gkgkg.r.gkgkg..',
      '..gdgd.t.dgdg...',
      '......st........',
      '.......ts.......',
      '..g.g.st.g.g....',
      '.gkgkg.tgkgkg...',
      '..gdgd.tsdgd....',
      '......st........',
      '.......ts.......',
      '.......t........',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // A spike of white hooded flowers over narrow paired leaves.
  turtlehead: {
    name: 'White turtlehead',
    palette: { ...LEAF, w: '#f6f3ea', p: '#e9c8d6', s: '#8f8775' },
    rows: [
      '.......ww.......',
      '......wpws......',
      '.......wws......',
      '......wpws......',
      '.......wws......',
      '......wpws......',
      '.......dd.......',
      '..kk...d...kk...',
      '.kggk..d..kggk..',
      '..kggkkdkkggk...',
      '...kkk.d.kkk....',
      '..kgggkdkgggk...',
      '...kkk.d..kk....',
      '.......d........',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // A tall, narrow blue-green conifer.
  whiteCedar: {
    name: 'Atlantic white cedar',
    palette: {
      ...BARK,
      k: '#24413a',
      d: '#3e6b5c',
      g: '#5f9481',
      l: '#8fbfa9',
    },
    rows: [
      '.......kk.......',
      '......kgdk......',
      '......kgdk......',
      '.....kglgdk.....',
      '.....kggddk.....',
      '....kglggddk....',
      '.....kggddk.....',
      '....kglggddk....',
      '...kglgggdddk...',
      '....kggggddk....',
      '...kglgggdddk...',
      '..kgggggddddkk..',
      '...kkkkttkkkk...',
      '.......tu.......',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // Stiff palm-like fronds fanning out around an orange cone.
  coontie: {
    name: 'Coontie',
    palette: { ...LEAF, o: '#e0782a', r: '#b3501a' },
    rows: [
      '................',
      '.g....g..g....g.',
      '..g...g..g...g..',
      'g..g..g..g..g..g',
      '.g..g.g..g.g..g.',
      '..g..gd..dg..g..',
      'gg.g..gddg..g.gg',
      '..ggg.gddg.ggg..',
      '.....gdoodg.....',
      'ggggggorrogggggg',
      '.....gdoodg.....',
      '....gg.dd.gg....',
      '...g...dd...g...',
      '................',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // A low rosette of narrow leaves and a slender flower spike.
  plantain: {
    name: 'Dwarf plantain',
    palette: { ...LEAF, s: '#9a8550', f: '#e8dcb4' },
    rows: [
      '.......f........',
      '.......sf.......',
      '......fs........',
      '.......sf.......',
      '......fs........',
      '.......s........',
      '.......d........',
      '.......d........',
      '.......d........',
      '..l....d....l...',
      '...gl..d..lg....',
      '.l..gl.d.lg..l..',
      '..ggggldlgggg...',
      '.kkddddddddddkk.',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // Bird's-foot violet: finely split leaves and a two-toned flower.
  prairieViolet: {
    name: "Bird's-foot violet",
    palette: {
      ...LEAF,
      p: '#5a2f9e',
      q: '#c4b2ee',
      y: '#f0c93a',
      w: '#f4eefc',
    },
    rows: [
      '................',
      '...pp..pp.......',
      '..pppppppp......',
      '...ppqqpp.......',
      '..qqqywqqq......',
      '.qqqqyyqqqq.....',
      '..qqqqqqqq......',
      '....qqqq........',
      '......d.........',
      '.g.g.gd..g.g.g..',
      '..g.g.d.g.g.g...',
      '.g.g.gdg.g.g....',
      '..ggggdgggg.....',
      '......d.........',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // A blue-purple flower spike over palm-shaped leaves.
  lupine: {
    name: 'Wild lupine',
    palette: { ...LEAF, b: '#4d5ec4', c: '#8ea0f0', w: '#eef0ff' },
    rows: [
      '.......c........',
      '......cbc.......',
      '......bwb.......',
      '.....cbcbc......',
      '......bwb.......',
      '.....cbcbc......',
      '......bwb.......',
      '.....cbcbc......',
      '.......d........',
      '.g.g.g.d.g.g.g..',
      '..ggg..d..ggg...',
      '.g.d.g.d.g.d.g..',
      '...d...d...d....',
      '....dddddddd....',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // A small hammock tree with glossy leaves and tiny white flowers.
  torchwood: {
    name: 'Torchwood',
    palette: { ...LEAF, ...BARK, w: '#fbfaf2', s: '#d8e8b0' },
    rows: [
      '......kkkk......',
      '....kkgsggkk....',
      '...kggwglgwgk...',
      '..kgwglgggglgk..',
      '..kgggggwgggdk..',
      '..kglgwggglgdk..',
      '...kdggggwgdk...',
      '....kkddddkk....',
      '......tkkt......',
      '.......tu.......',
      '......t.u.......',
      '.......tu.......',
      '......ttuu......',
      '.....tt..uu.....',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },

  // A climbing vine with yellow flowers and spiny seed pods.
  nickerbean: {
    name: 'Gray nickerbean',
    palette: { ...LEAF, y: '#f0cf3a', a: '#8f8a72', s: '#c9c2a0' },
    rows: [
      '.........yy.....',
      '........yyy.....',
      '..kk.....d......',
      '.kggk...d.......',
      '.kglgkdd..s.s...',
      '..kggd...sasas..',
      '...kd....aaaaa..',
      '....d...sasas...',
      '...d...d.s.s....',
      '..d..dd.........',
      '..d.d...kkk.....',
      '...d...kgggk....',
      '...d....kgk.....',
      '....d...........',
      '...nmmmmmmmmn...',
      '..nnnnnnnnnnnn..',
    ],
  },
};

export interface PlantRect {
  x: number;
  y: number;
  w: number;
  fill: string;
}

/** Merges horizontal runs of the same colour into single rects. */
export const plantToRects = (def: PlantSpriteDef): PlantRect[] => {
  const palette = { ...SOIL, ...def.palette };
  const rects: PlantRect[] = [];
  def.rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === ch) end++;
      if (ch !== '.') rects.push({ x, y, w: end - x, fill: palette[ch] });
      x = end;
    }
  });
  return rects;
};
