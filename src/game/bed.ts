// The ground plots grow in: where each plant stands, and the painted soil and
// grass around them.

import type { Picture } from './shading';

const fraction = (n: number) => n - Math.floor(n);

export interface PlantSpot {
  /** Left to right, 0–1. */
  x: number;
  /** Back to front, 0–1. */
  depth: number;
}

/**
 * Where plant `k` of a bed stands. It depends on nothing else, so planting
 * one more never moves the others, and golden-ratio steps keep even a few
 * plants well spread out.
 */
export const plantSpot = (k: number): PlantSpot => {
  const across = fraction(0.5 + k * 0.6180339887);
  const depth = fraction(0.45 + k * k * 0.3819660113 + k * 0.2360679);
  // Beds are rounded: rows at the back and front are narrower.
  const width = Math.sqrt(1 - ((depth - 0.5) * 1.5) ** 2);
  return { x: 0.5 + (across - 0.5) * width, depth };
};

/** The first `n` plants, furthest first, so nearer ones are drawn over them. */
export const plantSpots = (n: number): (PlantSpot & { k: number })[] =>
  Array.from({ length: n }, (_, k) => ({ k, ...plantSpot(k) })).sort(
    (a, b) => a.depth - b.depth
  );

/** Which of the three rows a plant is in: 0 is the furthest and smallest. */
export const rowOf = ({ depth }: PlantSpot) =>
  Math.min(2, Math.floor(depth * 3));

/** Repeatable 0–1 noise for a point. */
const hash = (x: number, y: number) =>
  fraction(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);

/** Soft blobs of noise; given `wrap`, it repeats after that many cells. */
const noise = (x: number, y: number, wrap?: [number, number]) => {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const ease = (t: number) => t * t * (3 - 2 * t);
  const a = ease(x - x0);
  const b = ease(y - y0);
  const at = (cx: number, cy: number) =>
    wrap ? hash(cx % wrap[0], cy % wrap[1]) : hash(cx, cy);
  return (
    (at(x0, y0) * (1 - a) + at(x0 + 1, y0) * a) * (1 - b) +
    (at(x0, y0 + 1) * (1 - a) + at(x0 + 1, y0 + 1) * a) * b
  );
};

type Rgb = [number, number, number];
const SOIL_LIGHT: Rgb = [162, 116, 74];
const SOIL_MID: Rgb = [143, 99, 61];
const SOIL_DARK: Rgb = [125, 84, 52];
const TURF: Rgb = [95, 148, 70];
const TURF_LIGHT: Rgb = [123, 176, 85];

const draw = (
  width: number,
  height: number,
  colourAt: (x: number, y: number) => [...Rgb, number] | Rgb | null
): Picture => {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const c = colourAt(x, y);
      if (c) data.set([c[0], c[1], c[2], c[3] ?? 255], (y * width + x) * 4);
    }
  return { width, height, data };
};

const soilAt = (x: number, y: number, seed: number): Rgb => {
  const n = noise(x / 5 + seed, y / 2.5);
  return n > 0.62 ? SOIL_LIGHT : n < 0.35 ? SOIL_DARK : SOIL_MID;
};

/** A rounded patch of bare soil with a ragged, grassy edge. */
export const soilPatch = (
  width: number,
  height: number,
  seed: number
): Picture =>
  draw(width, height, (x, y) => {
    const dx = (x + 0.5 - width / 2) / (width / 2);
    const dy = (y + 0.5 - height / 2) / (height / 2);
    const edge =
      Math.hypot(dx, dy) + (noise(x / 6 + seed, y / 4 + seed) - 0.2) * 0.3;
    if (edge > 1) return null;
    if (edge > 0.93) return hash(x, y + seed) > 0.35 ? TURF : null;
    return edge > 0.86 && hash(x, y) > 0.5 ? TURF : soilAt(x, y, seed);
  });

/** Ground seen close up: a lip of grass, with soil below it. */
export const soilGround = (width: number, height: number): Picture =>
  draw(width, height, (x, y) => {
    const top = Math.round(noise(x / 20, 5) * 4);
    if (y < top) return null;
    if (y < top + 3) return hash(x, 1) > 0.4 ? TURF : TURF_LIGHT;
    return soilAt(x, y, 0);
  });

type Rgba = [...Rgb, number];

/** Blades of grass, as strokes from the tip (2) down to the shaded root (0). */
const BLADES = [
  ['..22..', '.2..1.', '2...1.', '....1.', '...00.'],
  ['..22..', '.1..2.', '.1...2', '.1....', '.00...'],
  ['.2....', '..2...', '..1.2.', '..11..', '..00..'],
];

/** Root to tip, in the hue of the patch they grow in. Close in shade to the
 *  ground, so the plants standing on it stay the brightest thing there. */
const GRASS_HUES: Record<'cool' | 'green' | 'warm', Rgba[]> = {
  cool: [
    [58, 134, 112, 120],
    [92, 176, 128, 120],
    [170, 232, 166, 165],
  ],
  green: [
    [84, 146, 62, 120],
    [122, 184, 78, 120],
    [214, 242, 134, 170],
  ],
  warm: [
    [142, 152, 58, 110],
    [178, 188, 76, 120],
    [250, 230, 126, 170],
  ],
};

/** Tiny flowers in the grass: petal, shaded petal and heart. */
const SPECKS: [Rgba, Rgba, Rgba][] = [
  [
    [255, 226, 92, 255],
    [244, 170, 62, 255],
    [255, 248, 200, 255],
  ],
  [
    [244, 126, 196, 255],
    [212, 84, 140, 255],
    [255, 208, 232, 255],
  ],
  [
    [186, 160, 250, 255],
    [138, 112, 214, 255],
    [240, 230, 255, 255],
  ],
];

/**
 * Meadow grass, see-through so it can lie over any habitat's green: curved
 * blades that drift between cool, green and golden patches, thicker in lush
 * spots, with pale seeds and tiny flowers. It tiles without a seam.
 */
export const grassTile = (size = 128): Picture => {
  const data = new Uint8ClampedArray(size * size * 4);
  const put = (x: number, y: number, c: Rgba) =>
    data.set(c, (((y + size) % size) * size + ((x + size) % size)) * 4);
  const patch = (x: number, y: number, across: number, down: number) =>
    noise((x / size) * across, (y / size) * down, [across, down]);

  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const lush = patch(x, y, 4, 5);
      if (lush > 0.56) put(x, y, [52, 140, 70, lush > 0.66 ? 64 : 38]);
      else if (lush < 0.36) put(x, y, [255, 246, 170, 40]);
      else {
        const tone = patch(x, y, 5, 3);
        if (tone > 0.6) put(x, y, [255, 206, 96, 40]);
        else if (tone < 0.4) put(x, y, [70, 190, 180, 44]);
      }
    }

  // Staggered rows, a little uneven: thick in lush spots, sparse elsewhere.
  const step = 8;
  for (let row = 0; row < size / 4; row++)
    for (let col = 0; col < size / step; col++) {
      const x = col * step + (row % 2) * 4 + Math.floor(hash(col, row) * 3);
      const y = row * 4 + Math.floor(hash(row + 40, col) * 2);
      const lush = patch(x, y, 4, 5);
      if (hash(col + 9, row + 3) > lush * 1.5 - 0.1) continue;
      const tone = patch(x, y, 5, 3);
      const hue = tone > 0.6 ? 'warm' : tone < 0.4 ? 'cool' : 'green';
      const blade = BLADES[Math.floor(hash(col, row + 70) * BLADES.length)];
      blade.forEach((row, r) =>
        [...row].forEach((ch, c) => {
          if (ch !== '.') put(x + c, y + r, GRASS_HUES[hue][Number(ch)]);
        })
      );
    }

  for (let i = 0; i < size / 9; i++)
    put(
      Math.floor(hash(i, 21) * size),
      Math.floor(hash(i, 22) * size),
      [255, 250, 214, 190]
    );

  for (let i = 0; i < size / 26; i++) {
    const [petal, shade, heart] = SPECKS[i % SPECKS.length];
    const x = Math.floor(hash(i, 31) * size);
    const y = Math.floor(hash(i, 32) * size);
    for (const [dx, dy] of [
      [0, 0],
      [5, 2],
      [2, 6],
    ]) {
      put(x + dx, y + dy, heart);
      put(x + dx + 1, y + dy, petal);
      put(x + dx, y + dy + 1, petal);
      put(x + dx + 1, y + dy + 1, shade);
    }
  }
  return { width: size, height: size, data };
};

/** A picture faded toward the light, for plants further away. */
export const hazy = (
  { width, height, data }: Picture,
  amount: number
): Picture => {
  const out = new Uint8ClampedArray(data);
  for (let i = 0; i < out.length; i += 4) {
    out[i] += (214 - out[i]) * amount;
    out[i + 1] += (232 - out[i + 1]) * amount;
    out[i + 2] += (196 - out[i + 2]) * amount;
  }
  return { width, height, data: out };
};

/**
 * The village's ground: meadow with a trodden green in the middle and lanes
 * running out from it, at the scene's angle.
 */
export const villageGround = (
  width: number,
  height: number,
  glen: { x: number; y: number }
): Picture => {
  const grass = grassTile(128);
  return draw(width, height, (x, y) => {
    const dx = x - width / 2;
    const dy = (y - height / 2) * 1.7;
    const ragged = (noise(x / 7, y / 5 + 9) - 0.5) * 9;
    // Lanes run along the two directions buildings face.
    const lane =
      Math.min(Math.abs(dx - dy), Math.abs(dx + dy)) * 0.7 +
      Math.hypot(dx, dy) * 0.035;
    const path = Math.min(Math.hypot(dx, dy) - 21, lane - 5) + ragged * 0.5;
    if (path < 0) {
      const n = noise(x / 6, y / 3);
      const sand: Rgb =
        n > 0.62
          ? [226, 196, 142]
          : n < 0.35
            ? [198, 162, 108]
            : [212, 180, 126];
      return path > -1.4 ? [184, 164, 98] : sand;
    }
    // Deep moss in the glade where the mushrooms grow.
    const glade =
      Math.hypot(dx - glen.x, (y - height / 2 - glen.y) * 1.6) + ragged * 1.6;
    const lush = glade < 40 ? 1 : noise(x / 22, y / 15 + 3);
    const base: Rgb =
      lush === 1
        ? [104, 156, 84]
        : lush > 0.58
          ? [134, 184, 92]
          : lush < 0.4
            ? [166, 206, 112]
            : [150, 196, 102];
    const at = ((y % 128) * 128 + (x % 128)) * 4;
    const over = grass.data[at + 3] / 255;
    return base.map((c, i) =>
      Math.round(c + (grass.data[at + i] - c) * over)
    ) as Rgb;
  });
};
