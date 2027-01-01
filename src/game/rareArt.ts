// The trader's rare finds and keepsakes, painted 22 pixels square.

import { GoodsBox } from './goodsBox';
import type { FindId, KeepsakeId } from './rareGoods';
import type { Picture } from './shading';

type Spot = readonly [number, number];

const twinkle = (g: GoodsBox, spots: readonly Spot[], far: string) => {
  for (const [x, y] of spots) {
    g.lit(x, y, '#fff0a0', 0.4);
    g.lit(x + 1, y, far);
    g.lit(x, y + 1, far);
  }
};

const DRAW: Record<FindId | KeepsakeId, (g: GoodsBox) => void> = {
  silk(g) {
    g.block(6, 5, 10, 13, '#f2bc3a', {
      round: true,
      pattern: (x, y) => ['#d99420', null, '#ffd970'][(y * 2 + x) % 5] ?? null,
    });
    g.block(5, 2, 12, 3, '#9a6a40');
    g.block(5, 18, 12, 3, '#9a6a40');
    g.line(16, 10, 20, 14, '#ffd970');
    g.line(20, 14, 18, 19, '#e8ac34');
  },
  compass(g) {
    g.block(10, 1, 3, 2, '#d69632');
    g.ball(11, 12.5, 8.4, 8.4, '#e2a432');
    g.ball(11, 12.5, 6, 6, '#fdf0d2', { flat: true });
    for (const [x, y] of [
      [11, 7],
      [11, 18],
      [6, 12],
      [16, 12],
    ])
      g.lit(x, y, '#8a6a3a');
    for (let i = -4; i <= 4; i++) {
      const needle = i < 0 ? '#d0402c' : '#4a6690';
      g.lit(11 - i * 0.5, 12.5 + i, needle);
      g.lit(12 - i * 0.5, 12.5 + i, needle, -0.3);
    }
    g.lit(11, 12, '#7a4a20');
  },
  oldMap(g) {
    g.block(3, 5, 16, 13, '#ecd6a0', {
      pattern: (x, y) =>
        x === 8 || x === 13 ? '#cfb278' : g.rnd(x, y) > 0.9 ? '#d3b680' : null,
    });
    for (const [x, y] of [
      [5, 15],
      [6, 13],
      [8, 12],
      [10, 12],
      [12, 10],
    ])
      g.lit(x, y, '#8a4a2c');
    g.line(14, 7, 17, 10, '#c8402c');
    g.line(17, 7, 14, 10, '#c8402c');
    for (const [x, y] of [
      [5, 8],
      [6, 7],
      [7, 8],
    ])
      g.lit(x, y, '#6a9a5a');
    g.ball(3, 11, 1.4, 7, '#d9ba78');
    g.ball(19, 11, 1.4, 7, '#c8a564');
  },
  bell(g) {
    g.line(6, 2, 11, 4, '#7fb04e');
    g.line(16, 2, 11, 4, '#5f9440');
    g.ball(11, 10, 5.5, 6, '#c8a8f0', { to: 13 });
    g.block(4, 13, 15, 2, '#a883dc', { round: true });
    for (const x of [5, 9, 13, 17]) g.lit(x, 15, '#b795e6');
    g.ball(11, 16.5, 1.6, 1.8, '#ffd34a');
    twinkle(
      g,
      [
        [2, 7],
        [19, 6],
        [20, 18],
        [3, 19],
      ],
      '#ffe07a'
    );
  },
  seedTin(g) {
    g.block(4, 8, 14, 12, '#5c9a78', { round: true });
    g.block(3, 5, 16, 3, '#3f7a5e', { round: true });
    g.block(4, 12, 14, 5, '#f6ead0', { round: true });
    g.flower(11, 14, '#e0689a');
    g.lit(7, 14, '#6fae4e');
    g.lit(15, 14, '#6fae4e');
  },
  dustJar(g) {
    g.ball(11, 13, 7, 7.4, '#cfe2e6', {
      pattern: (x, y) => {
        if (y < 10) return null;
        if (y === 10) return '#ffe488';
        const grain = g.rnd(x, y);
        return grain > 0.75 ? '#fff2a8' : grain < 0.25 ? '#d08c1c' : '#f4bc34';
      },
    });
    g.block(7, 4, 9, 3, '#a8744a', { round: true });
    g.line(6, 9, 6, 15, '#ffffff', 0.3);
    twinkle(
      g,
      [
        [3, 4],
        [18, 3],
        [20, 9],
      ],
      '#f4bc34'
    );
  },
  acornHat(g) {
    g.ball(11, 12, 8.5, 7, '#a87242', {
      to: 13,
      pattern: (x, y) =>
        (x + y * 2) % 4 === 0
          ? '#7a4e2c'
          : (x + y * 2) % 4 === 2
            ? '#c48c54'
            : null,
    });
    g.block(3, 13, 17, 2, '#8a5a34', { round: true });
    g.line(11, 5, 13, 2, '#6b452a', 0, 2);
    g.line(15, 12, 19, 6, '#d8483a');
    g.line(16, 12, 20, 7, '#b83430');
  },
  marble(g) {
    g.ball(11, 11, 8, 8, '#5fb4d6', {
      pattern: (_x, _y, u, v) => {
        const swirl = (Math.atan2(v, u) + Math.hypot(u, v) * 2.6 + 9) % 2.09;
        if (swirl < 0.5) return '#f2a23a';
        if (swirl < 0.9) return '#fdf2d0';
        return swirl < 1.3 ? '#d8548a' : null;
      },
    });
    g.ball(8, 7, 1.6, 1.3, '#ffffff', { flat: true });
  },
  feather(g) {
    for (let t = 0; t <= 1; t += 0.02) {
      const x = 17 - t * 12;
      const y = 3 + t * 16;
      const w = Math.sin(Math.min(1, t * 1.25) * 3.1) * 3.2;
      for (let k = -w; k <= w; k += 0.5) {
        const barred = Math.round(t * 17) % 3 === 0;
        g.lit(
          x + k * 0.8,
          y + k * 0.6,
          barred ? '#25407e' : k < 0 ? '#62a8ec' : '#3f7fd0',
          k < 0 ? 0.25 : -0.15
        );
      }
      if (t > 0.94 || t < 0.08) g.lit(x + 1, y - 1, '#f4f6ff', 0.3);
    }
    g.line(16, 4, 4, 21, '#e8eef8');
  },
  snailShell(g) {
    g.ball(8, 18, 6, 2, '#e6c49a');
    g.ball(12, 10, 7.6, 7.6, '#d9a878', {
      pattern: (_x, _y, u, v) => {
        const turn =
          (Math.atan2(v, u) / 6.283 + Math.hypot(u, v) * 2.4 + 5) % 1;
        return turn < 0.28 ? '#8f5838' : turn < 0.5 ? '#f0d2a8' : null;
      },
    });
  },
  fossilFern(g) {
    g.ball(11, 12, 9.4, 8.4, '#a9a294', {
      pattern: (x, y) => (g.rnd(x, y) > 0.85 ? '#8d8678' : null),
    });
    g.line(6, 18, 16, 5, '#5d5448');
    for (let i = 0; i < 6; i++) {
      const [x, y, l] = [7.5 + i * 1.5, 16 - i * 1.95, 4.4 - i * 0.5];
      g.line(x, y, x - l, y - 1.5, '#6e6354');
      g.line(x, y, x + l * 0.9, y + 1.6, '#6e6354');
    }
  },
  brassKey(g) {
    g.ball(7, 7, 5, 5, '#d9a53a', { hollow: 0.5 });
    g.line(10, 10, 18, 18, '#c8902a', 0, 2);
    g.line(15, 18, 17, 16, '#d9a53a');
    g.line(17, 20, 19, 18, '#d9a53a');
    g.lit(5, 4, '#fff6c8', 0.5);
  },
  teapot(g) {
    g.ball(3.6, 12.5, 2.8, 3.2, '#d2dce6', { hollow: 0.55 });
    g.ball(10.5, 13, 6.4, 5.6, '#e8eef2', {
      pattern: (x, y) =>
        y === 12 || y === 15 || ((y === 13 || y === 14) && x % 3 === 0)
          ? '#6f9ad0'
          : null,
    });
    g.ball(10.5, 7, 3, 1.4, '#d2dce6');
    g.lit(10, 5, '#6f9ad0');
    g.line(16, 13, 19, 9, '#dfe6ec', 0, 2);
    // A wisp of steam, warm enough to show on a pale shelf.
    g.line(19, 6, 18, 4, '#c9d6e4');
    g.line(20, 4, 19, 2, '#c9d6e4');
  },
  musicBox(g) {
    g.block(3, 11, 16, 9, '#a8623e');
    g.block(3, 14, 16, 1, '#e0b04a');
    g.block(4, 4, 14, 6, '#c47c50');
    g.block(5, 5, 12, 4, '#8a3f5c');
    g.flower(11, 17, '#f0c458');
    g.line(20, 15, 21, 15, '#d9a53a');
    g.lit(21, 14, '#d9a53a');
    g.line(13, 1, 13, 4, '#5a3f8a');
    g.line(16, 0, 16, 3, '#5a3f8a');
    g.line(13, 1, 16, 0, '#5a3f8a');
    g.ball(12.4, 4.6, 1, 1, '#5a3f8a');
    g.ball(15.4, 3.6, 1, 1, '#5a3f8a');
  },
  pearl(g) {
    g.ball(11, 16, 9, 4.6, '#8a8fa8', { from: 13 });
    g.ball(11, 8, 9, 6, '#9aa0b8', {
      to: 10,
      pattern: (x) => (x % 4 === 0 ? '#7c819c' : null),
    });
    g.ball(11, 14, 7, 2.6, '#e4d6ea');
    g.ball(11, 13, 3.4, 3.4, '#f8eef4', {
      pattern: (_x, _y, u, v) =>
        u > 0.3 ? '#d8c8ee' : v > 0.3 ? '#c8dcee' : null,
    });
  },
  lantern(g) {
    g.line(11, 0, 11, 3, '#6b4a34');
    g.block(8, 3, 7, 2, '#7a4a34');
    g.ball(11, 11, 7.4, 7.4, '#f08a4a', {
      from: 5,
      to: 17,
      pattern: (x, _y, u) =>
        Math.abs(u) < 0.35 ? '#ffd27a' : x % 3 === 0 ? '#d96a36' : null,
    });
    g.block(8, 17, 7, 2, '#7a4a34');
    g.line(11, 19, 11, 21, '#d8483a');
    // A moth painted on the paper.
    for (const [x, y] of [
      [-2, -1],
      [-1, -2],
      [-1, 0],
      [1, -2],
      [1, 0],
      [2, -1],
      [0, 0],
      [0, -1],
      [-1, -1],
      [1, -1],
    ])
      g.lit(11 + x, 11 + y, '#9a3f2a', -0.1);
  },
};

const pictures = new Map<FindId | KeepsakeId, Picture>();

/** A find or keepsake's picture, painted the first time it's wanted. */
export const rarePicture = (id: FindId | KeepsakeId): Picture => {
  let picture = pictures.get(id);
  if (!picture) {
    const g = new GoodsBox(Object.keys(DRAW).indexOf(id) + 1);
    DRAW[id](g);
    pictures.set(id, (picture = g));
  }
  return picture;
};
