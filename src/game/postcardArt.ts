// The postcards Monarchs send home: 18 small landscapes, painted in code.

import { chrysalisSprites } from './chrysalisSprites';
import { PostcardId, RARE_POSTCARD_IDS, STOP_IDS } from './journeyRoute';
import { Paint, Paintbox, clamp01, mix } from './paintbox';
import { pictureOf } from './pixelArt';
import type { Picture } from './shading';
import { butterflyPicture } from './sprites';

export const CARD_WIDTH = 64;
export const CARD_HEIGHT = 40;
const W = CARD_WIDTH;
const H = CARD_HEIGHT;

/** A Monarch hanging with closed wings, as they do in winter clusters. */
const HANGING = [
  '..kkk..',
  '.kokok.',
  'kookook',
  'kokookk',
  'kookokw',
  '.kokokk',
  '..kokw.',
  '...kk..',
];

/** Everything the landscapes are made of. */
class Card extends Paintbox {
  constructor(seed: number) {
    super(W, H, seed);
  }

  sky(top: Paint, bottom: Paint, height = H, middle?: Paint) {
    // All the way down, so no gap shows where the land dips.
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const t = clamp01(y / height + (this.rnd(x, y) - 0.5) * 0.1);
        const c = !middle
          ? mix(top, bottom, t)
          : t < 0.5
            ? mix(top, middle, t * 2)
            : mix(middle, bottom, t * 2 - 1);
        this.dot(x, y, c, 6);
      }
  }

  sun(cx: number, cy: number, r: number, paint: Paint, glow: Paint) {
    for (let y = -r * 3; y <= r * 3; y++)
      for (let x = -r * 3; x <= r * 3; x++) {
        const d = Math.hypot(x, y) / (r * 3);
        if (d < 1 && this.rnd(x + cx, y + cy) > d * 0.9 + 0.1)
          this.tint(cx + x, cy + y, glow, (1 - d) * 0.55);
      }
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++)
        if (x * x + y * y <= r * r + 0.6) this.dot(cx + x, cy + y, paint, 8);
  }

  stars(n: number) {
    for (let i = 0; i < n; i++)
      this.dot(
        this.rnd(i, 90) * W,
        this.rnd(i, 91) * 22,
        i % 3 ? '#dfe6ff' : '#fff2c0',
        4
      );
  }

  cloud(x: number, y: number, w: number, paint: Paint = '#ffffff') {
    for (let i = -w; i <= w; i++) {
      const h = Math.sqrt(1 - (i / w) ** 2) * w * 0.38;
      for (let j = -h; j <= 0; j++)
        this.dot(x + i, y + j, mix(paint, '#b9cbe0', j > -1 ? 0.35 : 0), 5);
    }
  }

  hills(
    y0: number,
    height: number,
    length: number,
    phase: number,
    top: Paint,
    bottom: Paint
  ) {
    for (let x = 0; x < W; x++) {
      const ridge =
        y0 +
        Math.sin(x / length + phase) * height +
        Math.sin((x / length) * 2.3 + phase * 2) * height * 0.35;
      for (let y = Math.round(ridge); y < H; y++)
        this.dot(x, y, mix(top, bottom, Math.min(1, (y - ridge) / 12)), 18);
    }
  }

  water(y0: number, y1: number, deep: Paint, light: Paint) {
    for (let y = y0; y < y1; y++)
      for (let x = 0; x < W; x++) {
        const glint = this.rnd(x >> 2, y) > 0.72 ? 0.8 : 0.1;
        const t = glint + ((y - y0) / (y1 - y0)) * 0.25;
        this.dot(x, y, mix(deep, light, t), 8);
      }
  }

  grass(y0: number, light: Paint, dark: Paint, tall = 0) {
    for (let x = 0; x < W; x++) {
      const top = y0 - Math.round(this.rnd(x, 1) * tall);
      for (let y = top; y < H; y++) {
        const t = this.rnd(x, 7) * 0.6 + ((y - top) / (H - top)) * 0.4;
        this.dot(x, y, mix(light, dark, t), 16);
      }
    }
  }

  /** Nearer ones are bigger. */
  flowers(n: number, y0: number, paints: readonly string[]) {
    for (let i = 0; i < n; i++) {
      const x = this.rnd(i, 50) * W;
      const y = y0 + this.rnd(i, 51) * (H - y0 - 1);
      const c = paints[i % paints.length];
      this.dot(x, y + 1, '#3f7a38');
      this.dot(x, y, c, 10);
      if (y <= y0 + 4) continue;
      this.dot(x - 1, y, mix(c, '#ffffff', 0.25));
      this.dot(x + 1, y, mix(c, '#402040', 0.15));
      this.dot(x, y - 1, mix(c, '#ffffff', 0.35));
    }
  }

  fir(x: number, base: number, height: number, dark: Paint, light: Paint) {
    for (let j = 0; j < height; j++) {
      const bough = (j % 4) / 3;
      const w = j * 0.27 * (0.72 + 0.4 * bough);
      for (let i = -w; i <= w; i++)
        this.dot(
          x + i,
          base - height + j,
          mix(dark, light, i < 0 ? 0.35 - 0.3 * bough : 0),
          16
        );
    }
  }

  tree(x: number, base: number, r: number, dark: Paint, light: Paint) {
    for (let j = 0; j < r + 2; j++) {
      this.dot(x, base - j, '#6b4a32');
      if (r > 4) this.dot(x + 1, base - j, '#513724');
    }
    const lumps = [
      [0, -r * 1.5, r],
      [-r * 0.7, -r * 1.1, r * 0.7],
      [r * 0.7, -r * 1.1, r * 0.7],
    ];
    for (const [dx, dy, k] of lumps)
      for (let y = -k; y <= k; y++)
        for (let i = -k; i <= k; i++) {
          if (i * i + y * y >= k * k + this.rnd(i + x, y) * 2) continue;
          const t = clamp01(0.5 - (i * 0.5 + y) / (k * 1.6));
          this.dot(x + dx + i, base + dy + y, mix(dark, light, t), 24);
        }
  }

  milkweed(x: number, base: number, height: number) {
    for (let j = 0; j < height; j++) {
      this.dot(x, base - j, '#5b8a3c');
      if (j % 4 !== 2 || j >= height - 2) continue;
      for (let i = 1; i < 5; i++) {
        const y = base - j - i / 2;
        this.dot(x - i, y, mix('#8fbf58', '#5b8f3e', i / 5));
        this.dot(x + i, y, mix('#5f9a48', '#3f7438', i / 5));
      }
    }
    for (let j = -3; j <= 1; j++)
      for (let i = -3; i <= 3; i++)
        if (i * i + j * j * 1.6 < 10)
          this.dot(
            x + i,
            base - height + j,
            mix('#f4b6d2', '#c05a92', (i + j + 5) / 9),
            26
          );
  }

  box(x: number, y: number, w: number, h: number, light: Paint, dark: Paint) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++)
        this.dot(x + i, y + j, mix(light, dark, i / w), 10);
  }

  roof(x: number, y: number, w: number, h: number, light: Paint, dark: Paint) {
    for (let j = 0; j < h; j++) {
      const k = ((w / 2) * (j + 1)) / h;
      for (let i = -k; i < k; i++)
        this.dot(x + w / 2 + i, y + j, mix(light, dark, (i + k) / (2 * k)), 14);
    }
  }

  cow(x: number, y: number) {
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 8; i++) {
        const white = this.rnd(x + (i >> 1), y + (j >> 1)) > 0.45;
        this.dot(x + i, y + j, white ? '#fbf7ee' : '#39323a', 8);
      }
    for (const i of [0, 1, 6, 7]) {
      this.dot(x + i, y + 4, '#d8cfc4');
      this.dot(x + i, y + 5, '#8f857c');
    }
    this.dot(x - 1, y, '#fbf7ee');
    this.dot(x - 2, y, '#39323a');
    this.dot(x - 1, y - 1, '#39323a');
    this.dot(x - 2, y + 1, '#e8a8a0');
  }

  /** A Monarch close by. */
  monarch(x: number, y: number) {
    this.stamp(butterflyPicture('milkweed', 'open'), x, y);
  }

  /** One further off. */
  flyer(x: number, y: number) {
    const wings: [number, number, string][] = [
      [-2, -2, '#3a241c'],
      [2, -2, '#3a241c'],
      [-1, -2, '#f59a3a'],
      [1, -2, '#ea7a24'],
      [-2, -1, '#f0862c'],
      [-1, -1, '#f59a3a'],
      [1, -1, '#ea7a24'],
      [2, -1, '#d9641c'],
      [0, -1, '#3a241c'],
      [0, 0, '#3a241c'],
      [-1, 0, '#d9641c'],
      [1, 0, '#c8501a'],
      [-1, 1, '#8a3a18'],
      [1, 1, '#7a3014'],
    ];
    for (const [i, j, c] of wings) this.dot(x + i, y + j, c, 5);
  }

  /** One far away. */
  speck(x: number, y: number) {
    this.dot(x, y, '#3a241c', 4);
    this.dot(x - 1, y - 1, '#f0862c');
    this.dot(x + 1, y - 1, '#d9641c');
    this.dot(x - 1, y, '#c8501a');
    this.dot(x + 1, y, '#a83f16');
  }

  hanging(x: number, y: number, flip: boolean) {
    HANGING.forEach((row, j) =>
      [...row].forEach((ch, i) => {
        if (ch === '.') return;
        const orange = this.rnd(x + i, y) > 0.5 ? '#f2923a' : '#e27a24';
        const c = ch === 'k' ? '#33221e' : ch === 'w' ? '#fff6ea' : orange;
        this.dot(x + (flip ? 6 - i : i), y + j, c, 14);
      })
    );
  }

  /** Dozens of them, clinging to one branch. */
  cluster(cx: number, y: number, width: number, rows: number) {
    for (let j = rows - 1; j >= 0; j--) {
      const n = Math.max(1, width - (j > rows - 2 ? 1 : 0));
      for (let i = 0; i < n; i++)
        this.hanging(
          Math.round(cx - n * 2.5 + i * 5 + (j % 2) * 2 - 1),
          y + j * 5 - 1,
          (i + j) % 2 === 1
        );
    }
  }
}

const SCENES: Record<PostcardId, (c: Card) => void> = {
  canada(c) {
    c.sky('#5aa6e6', '#e4f2ee', 20);
    c.cloud(12, 7, 7);
    c.cloud(40, 5, 5);
    c.cloud(56, 11, 6);
    c.hills(19, 0.7, 13, 1, '#8fb08a', '#7a9f6a');
    c.box(44, 9, 8, 12, '#c8563c', '#8f3528');
    c.roof(43, 5, 10, 4, '#8b5240', '#5f3830');
    c.box(52, 15, 5, 6, '#b84c36', '#7f3026');
    // Canola in flower.
    for (let y = 21; y < H; y++)
      for (let x = 0; x < W; x++) {
        const bloom = c.rnd(x, y) > 0.25 ? '#f6d63a' : '#a8b83a';
        c.dot(x, y, mix(bloom, '#e0b022', (y - 21) / 19), 22);
      }
    c.grass(34, '#8fc055', '#4d8a3c', 2);
    c.milkweed(11, 39, 16);
    c.milkweed(20, 39, 10);
    c.milkweed(57, 39, 11);
    c.monarch(25, 14);
  },
  minnesota(c) {
    c.sky('#6fb2e6', '#dceff2', 22);
    c.cloud(14, 8, 7);
    c.cloud(44, 5, 5);
    c.hills(15, 1.5, 9, 1, '#7fa6a0', '#5f8f80');
    for (let i = 0; i < 14; i++)
      c.fir(
        i * 5 + c.rnd(i, 2) * 3,
        22,
        7 + c.rnd(i, 3) * 6,
        '#24594a',
        '#5d9a68'
      );
    c.water(22, 31, '#3f86bb', '#a8d6ea');
    c.grass(32, '#93bf55', '#4f8a3c', 2);
    c.flowers(12, 33, ['#ffffff', '#f6cf45']);
    c.milkweed(13, 39, 15);
    c.milkweed(53, 39, 10);
    c.monarch(24, 16);
  },
  iowa(c) {
    c.sky('#f2955c', '#ffe7a4', 24, '#fbc479');
    c.sun(46, 15, 4, '#fff3c0', '#ffe08a');
    c.hills(23, 1, 12, 0, '#c79a58', '#b98a48');
    c.box(10, 17, 7, 7, '#b34a36', '#82302a');
    c.roof(9, 13, 9, 4, '#8a5a48', '#5d3a34');
    c.grass(25, '#e2b552', '#9a7a30', 5);
    for (let i = 0; i < 22; i++) {
      const x = c.rnd(i, 5) * W;
      const h = 4 + c.rnd(i, 6) * 9;
      for (let j = 0; j < h; j++) {
        const seedhead = j > h - 3;
        c.dot(
          x + (seedhead ? 1 : 0),
          H - j - c.rnd(i, 8) * 8,
          seedhead ? '#c46a48' : '#d6b45a'
        );
      }
    }
    c.flowers(16, 29, ['#b65fb0', '#f2d14a', '#e07aa6']);
    c.flyer(30, 12);
    c.flyer(22, 8);
    c.speck(38, 7);
    c.speck(16, 13);
    c.speck(28, 5);
  },
  missouri(c) {
    c.sky('#8fb6e0', '#f6e3cc', 16);
    c.hills(13, 2.5, 8, 1, '#9a93b8', '#8a86a8');
    c.hills(18, 2.5, 7, 3, '#c98a5a', '#a8643e');
    const autumn = [
      ['#b8432a', '#f0875a'],
      ['#d97a2a', '#f6b25a'],
      ['#e0a534', '#ffe08a'],
      ['#8f9a40', '#c9cf74'],
    ];
    for (let i = 0; i < 26; i++) {
      const [dark, light] = autumn[i % 4];
      c.tree(c.rnd(i, 1) * W, 24 + c.rnd(i, 2) * 5, 2, dark, light);
    }
    c.water(29, 34, '#4a86a8', '#b9dbe0');
    c.grass(34, '#a8a848', '#6f7a34', 2);
    // Goldenrod.
    for (let i = 0; i < 9; i++) {
      const x = 3 + i * 7 + c.rnd(i, 4) * 3;
      for (let j = 0; j < 7; j++) {
        c.dot(
          x + Math.sin(j / 2),
          H - j,
          j > 2 ? mix('#ffd83a', '#d99a1a', c.rnd(i, j)) : '#5f8038'
        );
        if (j > 3) c.dot(x + 1, H - j, '#f3b929');
      }
    }
    c.monarch(38, 3);
    c.speck(22, 8);
    c.speck(28, 5);
  },
  oklahoma(c) {
    c.sky('#4f9fe0', '#f9e8bc', 26);
    c.sun(32, 9, 5, '#fff6c8', '#ffe684');
    c.hills(25, 1, 16, 2, '#cf8a5a', '#b85c38');
    c.hills(29, 1.2, 11, 4, '#c9683e', '#96412a');
    for (let i = 0; i < 50; i++)
      c.dot(
        c.rnd(i, 1) * W,
        29 + c.rnd(i, 2) * 10,
        i % 2 ? '#b6a050' : '#8a9a48'
      );
    // A wind pump.
    for (let j = 0; j < 15; j++) {
      c.dot(51, 30 - j, '#8a8f96');
      c.dot(54 - (j > 7 ? 1 : 0), 30 - j, '#6a6f78');
    }
    for (let a = 0; a < 8; a++)
      for (let r = 1; r < 5; r++)
        c.dot(
          52 + Math.cos(a * 0.785) * r,
          14 + Math.sin(a * 0.785) * r,
          r > 2 ? '#dfe4ea' : '#aab2bc'
        );
    for (let i = 0; i < 9; i++) {
      const [x, y] = [8 + i * 4.6, 22 - Math.sin(i / 2.6) * 7];
      if (i < 3) c.flyer(x, y);
      else c.speck(x, y);
    }
  },
  texas(c) {
    c.sky('#9a8fd0', '#ffd7a0', 20, '#f0a9a0');
    c.hills(16, 2, 9, 1, '#a59ab8', '#8c8aa0');
    c.hills(20, 2, 6, 2, '#9fae7a', '#7d8f5c');
    c.grass(31, '#a5b45c', '#6d8a40', 1);
    c.water(26, 31, '#4fa2a4', '#bfe6d8');
    // A limestone bluff.
    c.box(0, 22, 18, 8, '#efe2c0', '#cdb78e');
    c.tree(44, 33, 7, '#3f6b3a', '#9cc062');
    c.flowers(10, 33, ['#f2d14a', '#ffffff']);
    for (const [x, y] of [
      [36, 20],
      [41, 17],
      [47, 18],
      [52, 23],
      [39, 24],
      [46, 24],
      [50, 20],
    ])
      c.speck(x, y);
    c.monarch(18, 8);
  },
  mexico(c) {
    c.sky('#9cc4c4', '#eef0cc');
    for (let i = 0; i < 9; i++)
      c.fir(i * 8 + c.rnd(i, 1) * 3, 37, 30, '#5f9484', '#a4c8a0');
    // Sunbeams through the trees.
    for (let i = 0; i < 4; i++)
      for (let y = 0; y < H; y++)
        for (let w = 0; w < 4; w++)
          c.tint(4 + i * 16 + w + y * 0.35, y, '#fff6c0', 0.2);
    for (let y = 0; y < H; y++)
      for (let i = 0; i < 6; i++)
        c.dot(2 + i, y, mix('#a07a5c', '#533a30', i / 5), 20);
    for (let x = 7; x < W; x++) {
      const y = 5 + Math.sin(x / 9) * 1.2;
      for (let k = 0; k < 3; k++)
        c.dot(x, y + k, mix('#96704f', '#4e362c', k / 2), 16);
      for (let k = 0; k < 4; k++)
        if (c.rnd(x, k) > 0.25)
          c.dot(x, y - k - 1, mix('#3f7a58', '#8fbf7c', k / 4), 20);
    }
    c.cluster(16, 8, 2, 3);
    c.cluster(36, 8, 3, 4);
    c.cluster(56, 8, 2, 3);
    c.grass(37, '#6f8f58', '#48683c', 1);
    c.monarch(20, 20);
    c.monarch(44, 15);
  },
  texasSpring(c) {
    c.sky('#7cc0ee', '#e8f4e6', 18);
    c.cloud(48, 8, 7);
    c.cloud(12, 6, 5);
    c.hills(15, 1.5, 10, 2, '#a6c48a', '#8ab06c');
    c.tree(8, 20, 4, '#4f8442', '#a9cf70');
    c.grass(19, '#86b85a', '#4f8a3e', 1);
    // Bluebonnets.
    for (let i = 0; i < 150; i++) {
      const x = c.rnd(i, 1) * W;
      const y = 20 + c.rnd(i, 2) * 19;
      c.dot(x, y, i % 3 ? '#4f63cf' : '#7b8cf0', 20);
      if (y <= 29) continue;
      c.dot(x, y - 1, '#96a4ff');
      c.dot(x, y - 2, '#eef0ff');
      c.dot(x, y + 1, '#3a4aa8');
    }
    c.milkweed(44, 39, 13);
    // Three eggs on its leaves.
    c.dot(41, 31, '#fffbe0', 2);
    c.dot(47, 33, '#fffbe0', 2);
    c.dot(40, 36, '#fffbe0', 2);
    c.monarch(20, 14);
  },
  arkansas(c) {
    c.sky('#a6d8e6', '#eaf6d8', 20);
    for (let i = 0; i < 12; i++)
      c.tree(i * 6 + c.rnd(i, 1) * 3, 22, 4, '#3f7f4a', '#9fd06c');
    c.grass(22, '#8cc25a', '#4d8a40', 1);
    // A creek, wider as it comes nearer.
    for (let y = 23; y < H; y++)
      for (let x = 0; x < W; x++) {
        const middle = 34 + Math.sin(y / 4) * 6;
        if (Math.abs(x - middle) >= 2 + (y - 22) * 0.55) continue;
        const glint = c.rnd(x >> 1, y) > 0.75;
        c.dot(
          x,
          y,
          glint ? '#d8f0ee' : mix('#66b2c4', '#4a92b0', (y - 22) / 18),
          8
        );
      }
    for (let i = 0; i < 24; i++) {
      const y = 5 + Math.sin(i / 5);
      c.dot(i, y, '#7a5638', 16);
      c.dot(i, y + 1, '#573a28', 12);
    }
    c.stamp(pictureOf(chrysalisSprites('milkweed')[1]), 8, 7);
    c.monarch(40, 9);
    c.flowers(10, 31, ['#f5a8c8', '#fff2a0']);
  },
  illinois(c) {
    c.sky('#78baec', '#e6f2ee', 24);
    c.cloud(50, 8, 6);
    c.hills(22, 0.6, 12, 0, '#a8c878', '#7fae58');
    c.box(18, 15, 24, 12, '#c4563e', '#8f362c');
    c.roof(16, 9, 28, 6, '#77798c', '#4f5064');
    c.box(27, 4, 6, 6, '#f2ead6', '#cbbfa6');
    c.roof(26, 1, 8, 3, '#77798c', '#4f5064');
    c.dot(29, 7, '#d9a93a');
    c.dot(30, 7, '#b8862a');
    for (const x of [21, 25, 33, 37]) c.box(x, 18, 3, 4, '#dff0f6', '#8fb6cc');
    c.box(29, 20, 3, 7, '#6b4630', '#4a2e22');
    c.grass(27, '#94c65c', '#559043', 1);
    c.flowers(44, 30, ['#e65a8a', '#f6cf45', '#a565c8', '#ffffff', '#ef7a3a']);
    c.flyer(12, 16);
    c.flyer(50, 20);
    c.speck(46, 13);
    c.speck(9, 24);
  },
  wisconsin(c) {
    c.sky('#74b8ec', '#eef6e6', 20);
    c.cloud(10, 6, 6);
    c.cloud(36, 8, 7);
    c.hills(15, 2, 10, 0, '#a8cf80', '#84b55e');
    c.hills(20, 1.6, 8, 2, '#8cc25e', '#5f9c44');
    c.box(40, 13, 12, 9, '#c8483a', '#8d2c2a');
    c.roof(38, 7, 16, 6, '#9a8f88', '#6a6060');
    c.box(44, 17, 4, 5, '#f4ead8', '#cfc0a8');
    c.box(55, 7, 5, 3, '#c9d4dc', '#7e8c98');
    c.box(55, 10, 5, 13, '#eef0ee', '#9aa4ac');
    c.grass(26, '#8fc858', '#4f9240', 1);
    c.cow(44, 28);
    c.cow(8, 25);
    c.milkweed(18, 39, 10);
    c.flowers(20, 32, ['#ffffff', '#f6cf45', '#b06fc8']);
    c.monarch(20, 12);
    c.flyer(32, 20);
  },
  home(c) {
    c.sky('#82bcea', '#fff0cc', 24);
    c.sun(52, 8, 4, '#fff6cc', '#ffe89a');
    c.cloud(30, 7, 6);
    for (let i = 0; i < 10; i++)
      c.fir(24 + i * 5, 24, 6 + c.rnd(i, 3) * 4, '#4c8a72', '#8fbf8a');
    c.water(24, 28, '#5a9fcf', '#bfe2ef');
    c.grass(28, '#9acb5c', '#549440', 1);
    c.tree(9, 34, 10, '#3f7a3c', '#b2d468');
    c.box(5, 26, 4, 9, '#8a6544', '#5f4230');
    // A gnome's toadstool house.
    c.box(38, 26, 7, 7, '#f6ead0', '#cdb894');
    for (let y = -5; y <= 0; y++)
      for (let x = -8; x <= 8; x++) {
        if ((x * x) / 64 + (y * y) / 26 >= 1) continue;
        const spot = (x + y * 2 + 20) % 6 < 1.4;
        c.dot(
          41 + x,
          26 + y,
          spot ? '#fff4e0' : mix('#e8573e', '#a82c2c', (x + 8) / 16),
          12
        );
      }
    c.box(40, 29, 2, 4, '#7a4f34', '#573524');
    c.flowers(34, 33, ['#e67ab0', '#f6cf45', '#ffffff', '#a77be0']);
    c.monarch(22, 12);
    c.flyer(34, 16);
    c.speck(46, 14);
  },
  northernLights(c) {
    c.sky('#101a44', '#2f5a7a', H, '#1c3566');
    c.stars(34);
    const curtains = [
      ['#5ff0a8', '#58d0e0'],
      ['#58e0d0', '#a878f0'],
      ['#b07af0', '#f07ac0'],
    ];
    curtains.forEach(([low, high], k) => {
      for (let x = 0; x < W; x++) {
        const base = 9 + k * 5 + Math.sin(x / 8 + k * 1.7) * 4;
        const h = 8 + c.rnd(x, k) * 4;
        for (let j = 0; j < h; j++)
          c.tint(x, base - j, mix(low, high, j / h), 0.5 * (1 - j / h) + 0.06);
      }
    });
    for (let i = 0; i < 15; i++)
      c.fir(i * 5, 30, 6 + c.rnd(i, 2) * 6, '#16323e', '#3f7a78');
    c.water(30, 36, '#1c3a62', '#5fc8b0');
    c.grass(36, '#2c4a44', '#182c30', 1);
    c.tree(50, 37, 7, '#1f4038', '#4a7a5c');
    for (const [x, y] of [
      [44, 26],
      [49, 23],
      [54, 26],
      [47, 29],
      [52, 30],
      [57, 29],
      [50, 26],
    ])
      c.speck(x, y);
  },
  nightRoost(c) {
    c.sky('#1f2a5c', '#a8688c', 30, '#4a4784');
    c.stars(26);
    c.sun(50, 8, 4, '#fdf3d0', '#c9c4ee');
    c.hills(27, 1.5, 9, 1, '#35406a', '#28304f');
    c.grass(32, '#33503f', '#1f3430', 1);
    c.tree(24, 36, 12, '#25443c', '#55785a');
    for (let i = 0; i < 46; i++) {
      const a = c.rnd(i, 1) * Math.PI * 2;
      const r = Math.sqrt(c.rnd(i, 2)) * 13;
      c.speck(24 + Math.cos(a) * r, 17 + Math.sin(a) * r * 0.8);
    }
  },
  storm(c) {
    c.sky('#3a4460', '#c9c8a8', 26, '#6c7690');
    for (let k = 0; k < 7; k++)
      c.cloud(k * 11, 8 + c.rnd(k, 1) * 6, 10, k % 2 ? '#5a6482' : '#717c98');
    for (let i = 0; i < 60; i++) {
      const x = 40 + c.rnd(i, 3) * 26;
      const y = 14 + c.rnd(i, 4) * 14;
      c.tint(x, y, '#b9c8dc', 0.7);
      c.tint(x - 1, y + 1, '#b9c8dc', 0.6);
    }
    let bolt = 52;
    for (let y = 12; y < 27; y++) {
      bolt += y % 4 < 2 ? -1 : 1;
      c.dot(bolt, y, '#fff6c0', 4);
    }
    c.hills(26, 1, 12, 1, '#a09a58', '#6f7040');
    c.grass(30, '#b0a850', '#6a6e38', 3);
    c.flyer(10, 20);
    c.flyer(18, 17);
    c.flyer(27, 21);
    for (let i = 0; i < 8; i++) c.speck(4 + i * 5, 23 + Math.sin(i * 2) * 3);
    c.monarch(28, 4);
  },
  dayOfTheDead(c) {
    c.sky('#2c2354', '#c4647a', 24, '#6a3f78');
    c.stars(16);
    c.hills(20, 3, 8, 1, '#4a3766', '#352a50');
    c.grass(26, '#6a4a3a', '#4a3230');
    // An altar in three steps, edged with marigolds and candles.
    const cloths = [
      ['#c84a78', '#8f2f5a'],
      ['#8a4fc0', '#5c3290'],
      ['#2f9a9a', '#1f6a70'],
    ];
    cloths.forEach(([light, dark], s) =>
      c.box(14 + s * 5, 31 - s * 5, 36 - s * 10, 5, light, dark)
    );
    for (let i = 0; i < 70; i++) {
      const s = i % 3;
      c.dot(
        14 + s * 5 + c.rnd(i, 1) * (36 - s * 10),
        31 - s * 5 - c.rnd(i, 2) * 2,
        i % 2 ? '#ffae2a' : '#ff7f1a',
        20
      );
    }
    for (const [x, y] of [
      [18, 29],
      [46, 29],
      [23, 24],
      [41, 24],
      [29, 19],
      [35, 19],
    ]) {
      c.box(x, y - 2, 2, 3, '#fff6e0', '#dccba8');
      c.dot(x, y - 3, '#ffd34a', 2);
      c.dot(x, y - 4, '#fff2a8', 2);
      for (let a = 0; a < 12; a++)
        c.tint(x + Math.cos(a) * 3, y - 3 + Math.sin(a) * 3, '#ffc85a', 0.25);
    }
    for (let i = 0; i < 60; i++)
      c.dot(
        c.rnd(i, 8) * W,
        36 + c.rnd(i, 9) * 4,
        i % 2 ? '#ff9a20' : '#ffc23a'
      );
    c.monarch(24, 2);
    c.flyer(10, 14);
    c.flyer(54, 12);
    c.speck(48, 6);
    c.speck(14, 8);
  },
  snow(c) {
    c.sky('#9fb4d0', '#eef2f6');
    for (let i = 0; i < 8; i++)
      c.fir(i * 9 + c.rnd(i, 1) * 4, 35, 24, '#6f92a0', '#dfeaf0');
    c.fir(18, 38, 34, '#2f5a58', '#b9d4d2');
    c.fir(48, 38, 30, '#2f5a58', '#b9d4d2');
    for (const [x, top, h] of [
      [18, 10, 26],
      [48, 14, 22],
    ])
      for (let i = 0; i < 60; i++) {
        const y = top + c.rnd(i, x) * h;
        const w = (y - top + 3) * 0.26;
        c.speck(x + (c.rnd(i, x + 1) - 0.5) * 2 * w, y);
      }
    for (let x = 0; x < W; x++)
      for (let y = 36 - Math.round(Math.sin(x / 7)); y < H; y++)
        c.dot(x, y, mix('#ffffff', '#c2d2e6', (y - 35) / 5), 8);
    for (let i = 0; i < 60; i++)
      c.dot(c.rnd(i, 11) * W, c.rnd(i, 12) * 38, '#ffffff', 2);
  },
  riverOfWings(c) {
    c.sky('#3f8fd8', '#d6ecf0', 30);
    c.hills(24, 4, 8, 1, '#7fa0a8', '#5f8890');
    c.hills(29, 3, 7, 3, '#5f9468', '#3f7050');
    for (let i = 0; i < 12; i++)
      c.fir(c.rnd(i, 1) * W, 39, 6 + c.rnd(i, 2) * 6, '#27584a', '#6fa06c');
    for (let i = 0; i < 150; i++) {
      const t = c.rnd(i, 3);
      const x = t * 70 - 3;
      const y =
        30 - t * 24 + Math.sin(t * 7) * 4 + (c.rnd(i, 4) - 0.5) * (3 + t * 13);
      if (t > 0.75 && i % 3 === 0) c.flyer(x, y);
      else c.speck(x, y);
    }
    c.monarch(44, 8);
  },
};

const ORDER: readonly PostcardId[] = [...STOP_IDS, ...RARE_POSTCARD_IDS];
const pictures = new Map<PostcardId, Picture>();

/** A postcard's picture, painted the first time it's wanted. */
export const postcardPicture = (id: PostcardId): Picture => {
  let picture = pictures.get(id);
  if (!picture) {
    const card = new Card(ORDER.indexOf(id) + 1);
    SCENES[id](card);
    pictures.set(id, (picture = card));
  }
  return picture;
};
