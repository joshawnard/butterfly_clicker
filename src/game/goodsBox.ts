// A 22-pixel-square paintbox for small goods: gifts, rare finds and
// keepsakes. Light comes from the top left; shade leans cool and light leans
// warm, with no outlines.

import { Paint, Paintbox, mix } from './paintbox';

export const SIZE = 22;

/** A colour that depends on the place, or nothing to keep the plain one. */
export type Pattern = (
  x: number,
  y: number,
  u: number,
  v: number
) => Paint | null;

export class GoodsBox extends Paintbox {
  constructor(seed: number) {
    super(SIZE, SIZE, seed);
  }

  /** A pixel lit from -1, in shade, to 1, in full light. */
  lit(x: number, y: number, paint: Paint, light = 0) {
    this.dot(
      x,
      y,
      light > 0
        ? mix(paint, '#fff4c8', Math.min(0.75, light * 0.6))
        : mix(paint, '#3e2246', Math.min(0.7, -light * 0.6)),
      16
    );
  }

  /** A rounded lump, with light bounced back into its shaded edge. */
  ball(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    paint: Paint,
    {
      from = 0,
      to = SIZE,
      hollow = 0,
      flat = false,
      pattern,
    }: {
      /** Only the rows between these. */
      from?: number;
      to?: number;
      /** A ring, with this much of the middle left out. */
      hollow?: number;
      flat?: boolean;
      pattern?: Pattern;
    } = {}
  ) {
    for (
      let y = Math.max(from, Math.floor(cy - ry));
      y <= Math.min(to, cy + ry + 1);
      y++
    )
      for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d > 1.02 || d < hollow * hollow) continue;
        const bounce = d > 0.72 && u + v > 0.3 ? 0.22 : 0;
        const light = (-u * 0.55 - v * 0.75) * 0.95 + bounce;
        this.lit(x, y, pattern?.(x, y, u, v) ?? paint, flat ? 0 : light);
      }
  }

  /** A block, or an upright cylinder if it's round. */
  block(
    x: number,
    y: number,
    w: number,
    h: number,
    paint: Paint,
    { round = false, pattern }: { round?: boolean; pattern?: Pattern } = {}
  ) {
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const u = w < 2 ? 0 : (i / (w - 1)) * 2 - 1;
        const v = h < 2 ? 0 : (j / (h - 1)) * 2 - 1;
        const light = round
          ? 0.55 - Math.abs(u + 0.35) * 0.9 + (u > 0.85 ? 0.25 : 0)
          : -u * 0.3 - v * 0.3;
        this.lit(x + i, y + j, pattern?.(x + i, y + j, i, j) ?? paint, light);
      }
  }

  line(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    paint: Paint,
    light = 0,
    thick = 1
  ) {
    const n = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 2) || 1;
    for (let i = 0; i <= n; i++)
      for (let k = 0; k < thick; k++)
        this.lit(
          x1 + ((x2 - x1) * i) / n + k,
          y1 + ((y2 - y1) * i) / n,
          paint,
          // Lit along its left side.
          light + (thick > 1 ? 0.3 - (k * 0.5) / (thick - 1) : 0)
        );
  }

  flower(x: number, y: number, paint: Paint) {
    this.lit(x, y, '#ffd94a', 0.3);
    this.lit(x - 1, y, paint, 0.2);
    this.lit(x + 1, y, paint, -0.2);
    this.lit(x, y - 1, paint, 0.4);
    this.lit(x, y + 1, paint, -0.3);
  }
}
