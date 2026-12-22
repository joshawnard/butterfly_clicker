// Colour ramps. Every sprite is drawn by hand as a small grid of flat
// colours; this keeps every pixel of that drawing and gives each colour a
// ramp that travels in hue as well as shade: purple runs from pink in the
// light to deep blue in the shade, green from lime to teal, white to
// lavender. Light comes from the top left. No outlines are added.

/** A finished picture: RGBA bytes, row by row. */
export interface Picture {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

type Oklch = { l: number; c: number; h: number };

const toLinear = (v: number) =>
  v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
const toGamma = (v: number) =>
  v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055;

/** Oklch keeps lightness and hue apart the way eyes do, so ramps stay even. */
const hexToOklch = (hex: string): Oklch => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [16, 8, 0].map((s) => toLinear(((n >> s) & 255) / 255));
  const x = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const y = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const z = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * x - 2.428592205 * y + 0.4505937099 * z;
  const B = 0.0259040371 * x + 0.7827717662 * y - 0.808675766 * z;
  return {
    l: 0.2104542553 * x + 0.793617785 * y - 0.0040720468 * z,
    c: Math.hypot(A, B),
    h: Math.atan2(B, A),
  };
};

const oklchToRgb = ({ l, c, h }: Oklch): number[] => {
  const A = c * Math.cos(h);
  const B = c * Math.sin(h);
  const x = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const y = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const z = (l - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ].map((v) => Math.round(255 * toGamma(Math.min(1, Math.max(0, v)))));
};

const YELLOW = 1.75;
const VIOLET = -1.35;

/** Turns a hue part of the way to another, the short way round. */
const turn = (from: number, to: number, by: number) => {
  const gap = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + Math.sign(gap) * Math.min(Math.abs(gap), by);
};

/** Steps either side of a drawn colour in its ramp. */
const STEPS = 3;

/** One step of a colour's ramp: 0 is the colour as drawn. */
const rampStep = (base: Oklch, step: number): number[] => {
  if (step === 0) return oklchToRgb(base);
  const grey = base.c < 0.035;
  if (step > 0) {
    // Near-black only lifts a little, and stays cool, so it reads as black.
    const dark = base.l < 0.36;
    return oklchToRgb({
      l: base.l + Math.min((0.97 - base.l) * 0.2, base.l * 0.17) * step,
      c: dark && grey ? base.c + 0.012 * step : base.c * (1 - 0.03 * step),
      h: grey
        ? dark
          ? VIOLET
          : YELLOW
        : turn(base.h, YELLOW, dark ? 0 : 0.17 * step),
    });
  }
  // Shade is cooler and, for greys and whites, clearly lavender.
  const down = -step;
  return oklchToRgb({
    l: base.l * (0.9 - 0.012 * down) ** down,
    c: grey ? base.c + 0.02 * down : base.c * (1 + 0.03 * down),
    h: grey ? VIOLET : turn(base.h, VIOLET, 0.17 * down),
  });
};

const REACH = 2;
/** Every offset within reach, weighted so nearer pixels count for more. */
const NEAR: { x: number; y: number; w: number }[] = [];
for (let y = -REACH; y <= REACH; y++)
  for (let x = -REACH; x <= REACH; x++) {
    const d = Math.hypot(x, y);
    if (d > 0 && d <= REACH + 0.3) NEAR.push({ x, y, w: 1 / d / d });
  }
/** The most `lean` can add up to: a straight edge with nothing beyond it. */
const FULL = NEAR.reduce((sum, n) => sum + (n.y > 0 ? n.y * n.w : 0), 0);

const LIGHT = { x: -0.55, y: -0.835 };
/**
 * Folds and tufts: soft slanting clumps of light and dark, so a broad area
 * isn't one even slope.
 */
const clump = (x: number, y: number) =>
  Math.sin(x * 1.7 + y * 0.9) * Math.cos(y * 1.5 - x * 0.7);

const isHex = (colour: string) => colour.startsWith('#');

/** Reads `rgba(r, g, b, a)`, used only for see-through scaffolding. */
const rgba = (colour: string): number[] => {
  const [r, g, b, a = 1] = (colour.match(/[\d.]+/g) ?? []).map(Number);
  return [r, g, b, a * 255];
};

export interface ShadeOptions {
  /** Keep the drawn colours: for glows and other light, which has no form. */
  flat?: boolean;
}

/** Draws a grid of palette keys (`.` is clear) as a finished picture. */
export const paint = (
  rows: readonly string[],
  palette: Readonly<Record<string, string>>,
  options?: ShadeOptions
): Picture =>
  shade(
    rows.map((row) => [...row].map((ch) => (ch === '.' ? '' : palette[ch]))),
    options
  );

/** Lights a grid of colours ('' is clear). */
export const shade = (
  grid: string[][],
  { flat = false }: ShadeOptions = {}
): Picture => {
  const height = grid.length;
  const width = grid[0].length;
  const data = new Uint8ClampedArray(width * height * 4);
  const at = (x: number, y: number) => grid[y]?.[x] ?? '';

  const colours = new Map<string, Oklch>();
  const ramps = new Map<string, number[]>();
  for (const c of new Set(grid.flat()))
    if (isHex(c)) colours.set(c, hexToOklch(c));

  /**
   * How far two colours belong to one form, 0–1: light and dark green are
   * one leaf, but a red cap and its white spots are not.
   */
  const kinship = new Map<string, number>();
  const kin = (a: string, b: string) => {
    if (a === b) return 1;
    if (!isHex(b)) return 0;
    const key = a + b;
    let k = kinship.get(key);
    if (k === undefined) {
      const p = colours.get(a)!;
      const q = colours.get(b)!;
      const apart = Math.hypot(
        (p.l - q.l) * 1.1,
        p.c * Math.cos(p.h) - q.c * Math.cos(q.h),
        p.c * Math.sin(p.h) - q.c * Math.sin(q.h)
      );
      k = 0.35 + 0.6 * Math.max(0, 1 - apart / 0.3);
      kinship.set(key, k);
    }
    return k;
  };

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const colour = at(x, y);
      if (!colour) continue;
      const i = (y * width + x) * 4;
      if (!isHex(colour)) {
        data.set(rgba(colour), i);
        continue;
      }
      const base = colours.get(colour)!;
      let step = 0;
      if (!flat) {
        // Which way the surface leans, from where its form carries on.
        let gx = 0;
        let gy = 0;
        for (const n of NEAR) {
          const k = kin(colour, at(x + n.x, y + n.y)) * n.w;
          gx += n.x * k;
          gy += n.y * k;
        }
        const lean = -(gx * LIGHT.x + gy * LIGHT.y) / FULL;
        const shade = lean * 4 + 0.35 - (y / height) * 0.8 + clump(x, y) * 0.45;
        step = Math.min(STEPS, Math.max(-STEPS, Math.round(shade)));
      }
      const key = colour + step;
      let rgb = ramps.get(key);
      if (!rgb) ramps.set(key, (rgb = rampStep(base, step)));
      data.set(rgb, i);
      data[i + 3] = 255;
    }
  }
  return { width, height, data };
};

/** The left half copied over the right, so both wings match. */
export const mirrored = ({ width, height, data }: Picture): Picture => {
  const out = new Uint8ClampedArray(data);
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width / 2; x++) {
      const from = (y * width + x) * 4;
      out.set(data.subarray(from, from + 4), (y * width + width - 1 - x) * 4);
    }
  return { width, height, data: out };
};

/** Pictures side by side, standing on the same line, `gap` pixels apart. */
export const sideBySide = (pictures: Picture[], gap: number): Picture => {
  const height = Math.max(...pictures.map((p) => p.height));
  const width = pictures.reduce((sum, p) => sum + p.width + gap, 0);
  const data = new Uint8ClampedArray(width * height * 4);
  let left = 0;
  for (const p of pictures) {
    for (let y = 0; y < p.height; y++)
      data.set(
        p.data.subarray(y * p.width * 4, (y + 1) * p.width * 4),
        ((y + height - p.height) * width + left) * 4
      );
    left += p.width + gap;
  }
  return { width, height, data };
};

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

const word = (n: number) =>
  [n >>> 24, n >>> 16, n >>> 8, n].map((b) => b & 255);

const chunk = (type: string, body: number[]): number[] => {
  const bytes = [...[...type].map((c) => c.charCodeAt(0)), ...body];
  let crc = 0xffffffff;
  for (const b of bytes) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8);
  return [...word(body.length), ...bytes, ...word(~crc >>> 0)];
};

/**
 * The picture as a PNG address. Written by hand, uncompressed, so it needs
 * no canvas and works the same in tests; sprites are only a few kilobytes.
 */
export const toPng = ({ width, height, data }: Picture): string => {
  const raw: number[] = [];
  for (let y = 0; y < height; y++) {
    raw.push(0);
    for (let i = y * width * 4; i < (y + 1) * width * 4; i++) raw.push(data[i]);
  }
  let a = 1;
  let b = 0;
  for (const v of raw) {
    a = (a + v) % 65521;
    b = (b + a) % 65521;
  }
  const deflated = [0x78, 0x01];
  const BLOCK = 65535;
  for (let i = 0; i < raw.length; i += BLOCK) {
    const part = raw.slice(i, i + BLOCK);
    const n = part.length;
    deflated.push(i + BLOCK >= raw.length ? 1 : 0);
    deflated.push(n & 255, n >> 8, ~n & 255, (~n >> 8) & 255);
    for (const v of part) deflated.push(v);
  }
  deflated.push(...word(((b << 16) | a) >>> 0));
  const bytes = [
    ...[0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    ...chunk('IHDR', [...word(width), ...word(height), 8, 6, 0, 0, 0]),
    ...chunk('IDAT', deflated),
    ...chunk('IEND', []),
  ];
  let text = '';
  for (const v of bytes) text += String.fromCharCode(v);
  return `data:image/png;base64,${btoa(text)}`;
};
