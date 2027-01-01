// A small canvas for painting pictures pixel by pixel, with a little grain in
// every colour so nothing is one flat block. The same seed always gives the
// same picture.

import type { Picture } from './shading';

export type Rgb = readonly [number, number, number];
export type Paint = string | Rgb;

const toRgb = (c: Paint): Rgb =>
  typeof c === 'string'
    ? [
        parseInt(c.slice(1, 3), 16),
        parseInt(c.slice(3, 5), 16),
        parseInt(c.slice(5, 7), 16),
      ]
    : c;

export const mix = (a: Paint, b: Paint, t: number): Rgb => {
  const [from, to] = [toRgb(a), toRgb(b)];
  return [0, 1, 2].map(
    (i) => from[i] + (to[i] - from[i]) * t
  ) as unknown as Rgb;
};

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export class Paintbox implements Picture {
  readonly data: Uint8ClampedArray;

  constructor(
    readonly width: number,
    readonly height: number,
    private readonly seed: number
  ) {
    this.data = new Uint8ClampedArray(width * height * 4);
  }

  /** Always the same number, 0 to 1, for the same two inputs. */
  rnd(x: number, y: number): number {
    const v =
      Math.sin(x * 12.9898 + y * 78.233 + this.seed * 37.7) * 43758.5453;
    return v - Math.floor(v);
  }

  /** One solid pixel. `grain` is how much its colour may wander. */
  dot(px: number, py: number, paint: Paint, grain = 14) {
    const x = Math.round(px);
    const y = Math.round(py);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const [r, g, b] = toRgb(paint);
    const shade = (this.rnd(x, y) - 0.5) * grain;
    const warmth = (this.rnd(y + 9, x + 3) - 0.5) * grain * 0.6;
    this.data.set(
      [r + shade + warmth, g + shade, b + shade - warmth, 255],
      (y * this.width + x) * 4
    );
  }

  /** Tints a pixel that's already painted. */
  tint(px: number, py: number, paint: Paint, strength: number) {
    const x = Math.round(px);
    const y = Math.round(py);
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = (y * this.width + x) * 4;
    const under: Rgb = [this.data[i], this.data[i + 1], this.data[i + 2]];
    this.data.set(mix(under, paint, strength), i);
  }

  /** Another picture on top. */
  stamp({ width, height, data }: Picture, x: number, y: number) {
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++) {
        const at = (j * width + i) * 4;
        if (data[at + 3])
          this.dot(x + i, y + j, [data[at], data[at + 1], data[at + 2]], 4);
      }
  }
}
