// The gifts Monarchs send home, painted 22 pixels square. Light comes from
// the top left; shade leans cool and light leans warm, with no outlines.

import type { GiftId } from './journeyRoute';
import { GoodsBox, Pattern } from './goodsBox';
import type { Paint } from './paintbox';
import type { Picture } from './shading';

/** Paler in the middle, where light comes through. */
const glowing =
  (paint: Paint): Pattern =>
  (_x, _y, u, v) =>
    u * u + v * v < 0.25 ? paint : null;

const milkCap = (
  g: GoodsBox,
  cx: number,
  cy: number,
  rx: number,
  ry: number
) => {
  // Gills under the rim, then the ringed top.
  for (let y = 0; y <= ry * 1.5; y++) {
    const w = rx * (1 - (y / (ry * 1.5)) * 0.72);
    for (let x = -w; x <= w; x++)
      g.lit(
        cx + x,
        cy + y,
        Math.round(x) & 1 ? '#3f62b8' : '#6f9ae0',
        (-x / rx) * 0.35 - (y / ry) * 0.2
      );
  }
  const rings: [number, string][] = [
    [0.28, '#3c5aa6'],
    [0.5, '#86aee6'],
    [0.7, '#5378c4'],
    [0.86, '#a3c4ee'],
  ];
  g.ball(cx, cy, rx, ry, '#6d93d6', {
    pattern: (_x, _y, u, v) =>
      rings.find(([edge]) => Math.hypot(u, v) < edge)?.[1] ?? null,
  });
};

const DRAW: Record<GiftId, (g: GoodsBox) => void> = {
  floss(g) {
    for (let i = 0; i < 46; i++) {
      const a = g.rnd(i, 1) * Math.PI;
      const r = g.rnd(i, 2) * 9;
      g.line(
        11,
        11,
        11 + Math.cos(a) * r,
        10 - Math.sin(a) * r,
        '#f4efe6',
        g.rnd(i, 3) * 0.5 - 0.1
      );
    }
    for (let i = 0; i < 9; i++)
      g.lit(5 + g.rnd(i, 7) * 12, 3 + g.rnd(i, 8) * 7, '#8a5230', -0.1);
    g.ball(11, 15, 4, 6, '#9aa85c', {
      from: 10,
      pattern: (_x, y, u) => (Math.abs(u) < 0.3 && y < 17 ? '#d9c79a' : null),
    });
    g.line(11, 20, 11, 21, '#6f7f42');
  },
  seeds(g) {
    g.block(5, 4, 12, 16, '#e9d3a0', {
      pattern: (_x, _y, _i, j) =>
        j < 3 ? '#c9a060' : j > 12 ? '#7fae58' : null,
    });
    g.block(5, 7, 12, 1, '#a87a44');
    g.flower(11, 11, '#d86aa6');
    g.line(11, 13, 11, 16, '#4f8a3e');
    g.line(9, 14, 11, 15, '#6fae4e');
    for (const [x, y] of [
      [3, 20],
      [18, 19],
      [19, 21],
      [2, 18],
    ])
      g.ball(x, y, 1, 1, '#8a5a34');
  },
  gourd(g) {
    g.ball(11, 15, 6, 6, '#d9a24a');
    g.ball(11, 7, 3.4, 3.6, '#e2b25a');
    g.block(10, 1, 2, 3, '#7a5334');
    g.block(8, 10, 7, 1, '#9a4a3a');
    g.line(15, 9, 18, 5, '#9a4a3a');
    g.ball(18, 16, 2, 3, '#5ab4e8');
    g.ball(3, 18, 1.4, 2, '#5ab4e8');
  },
  goldenrod(g) {
    for (let k = -2; k <= 2; k++) {
      g.line(11, 20, 11 + k * 3, 7, '#5f8a3c');
      for (let i = 0; i < 16; i++)
        g.lit(
          11 + k * 3 + (g.rnd(i, k + 5) - 0.5) * 4,
          2 + g.rnd(i, k + 9) * 9,
          i % 4 ? '#f6c22e' : '#dd9412',
          g.rnd(i, 2) * 0.8 - 0.3
        );
    }
    g.block(8, 15, 7, 2, '#b4547a', { round: true });
    g.line(7, 17, 5, 20, '#b4547a');
  },
  milkCaps(g) {
    g.block(13, 12, 4, 8, '#8fb0e4', { round: true });
    milkCap(g, 14.5, 8, 6.5, 2.6);
    g.block(5, 16, 3, 5, '#8fb0e4', { round: true });
    milkCap(g, 6.5, 13.5, 5, 2);
    const litter: [number, number, string][] = [
      [2, 20, '#b8743a'],
      [3, 21, '#8f5a30'],
      [10, 20, '#7fae58'],
      [11, 21, '#5f8f40'],
      [18, 20, '#c98a42'],
      [19, 21, '#8f5a30'],
    ];
    for (const [x, y, c] of litter) g.lit(x, y, c);
  },
  clay(g) {
    g.ball(11, 15, 8.6, 5, '#b4694a', {
      pattern: (x, y) => ((x * 3 + y * 5) % 11 === 0 ? '#d99a78' : null),
    });
    g.ball(8, 10, 4.6, 3.6, '#c47a56');
    g.ball(14, 11, 3.6, 3, '#a65c40');
    for (const x of [4, 8, 13, 17]) g.lit(x, 20, '#7fa8b8');
  },
  copal(g) {
    g.ball(8, 13, 5, 5.5, '#f0a52a', { pattern: glowing('#ffdc78') });
    g.ball(15, 16, 4.4, 4, '#e58a1c', { pattern: glowing('#ffc95a') });
    g.ball(14, 8, 3, 3.2, '#ffc24a');
    for (const [x, y] of [
      [6, 10],
      [7, 10],
      [13, 6],
      [13, 14],
    ])
      g.lit(x, y, '#fffbe0', 0.7);
  },
  mould(g) {
    g.ball(11, 14, 7.4, 7, '#a88658');
    g.block(8, 5, 7, 3, '#96744a', { round: true });
    g.block(7, 8, 9, 1, '#6b4a2c');
    g.ball(11, 4.5, 4, 2, '#5a3c26');
    g.ball(9, 3, 1.3, 1, '#c8662e');
    g.ball(12, 2, 1.3, 1, '#8f9a3e');
    g.ball(14, 4, 1.3, 1, '#d99a3a');
    g.flower(11, 15, '#6fa04a');
  },
  scale(g) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2;
      g.lit(
        11 + Math.cos(a) * 9.5,
        11 + Math.sin(a) * 9.5,
        '#dfe6ff',
        g.rnd(i, 1) * 0.5
      );
    }
    const sheen = ['#c9b6f0', '#a8d8ee', '#f0c8dc', '#d8e2f4'];
    g.ball(11, 12, 5, 7, '#b9c6e6', {
      pattern: (x, y) => sheen[((x - y + 40) >> 1) % 4],
    });
    for (const [x, y] of [
      [4, 4],
      [18, 6],
      [17, 18],
    ]) {
      g.lit(x, y, '#ffffff', 0.5);
      g.lit(x - 1, y, '#dfe6ff');
      g.lit(x + 1, y, '#dfe6ff');
      g.lit(x, y - 1, '#dfe6ff');
      g.lit(x, y + 1, '#dfe6ff');
    }
  },
};

const pictures = new Map<GiftId, Picture>();

export const giftPicture = (id: GiftId): Picture => {
  let picture = pictures.get(id);
  if (!picture) {
    const g = new GoodsBox(Object.keys(DRAW).indexOf(id) + 1);
    DRAW[id](g);
    pictures.set(id, (picture = g));
  }
  return picture;
};
