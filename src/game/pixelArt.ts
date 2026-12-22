// Helpers for original pixel art drawn as text, and for turning any palette
// sprite into one cached image, so a screen full of them stays cheap.

import { PlantSpriteDef, plantToRects } from './plantSprites';

/**
 * A sprite from a block of text, one line per row. `.` or a missing end of a
 * line is transparent; other characters are keys into the palette.
 */
export const pixelArt = (
  name: string,
  palette: Readonly<Record<string, string>>,
  art: string
): PlantSpriteDef => {
  const lines = art.replace(/^\n/, '').trimEnd().split('\n');
  const width = Math.max(...lines.map((l) => l.trim().length));
  return {
    name,
    palette,
    rows: lines.map((l) => l.trim().padEnd(width, '.')),
  };
};

/** `top` drawn over `base`, starting at column x and row y. */
export const overlay = (
  base: PlantSpriteDef,
  top: PlantSpriteDef,
  x: number,
  y: number,
  name = base.name
): PlantSpriteDef => ({
  name,
  palette: { ...base.palette, ...top.palette },
  rows: base.rows.map((row, r) =>
    [...row]
      .map((ch, c) => {
        const over = top.rows[r - y]?.[c - x];
        return over && over !== '.' ? over : ch;
      })
      .join('')
  ),
});

const toUrl = (width: number, height: number, body: string) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" shape-rendering="crispEdges">${body}</svg>`
  )}`;

const rectMarkup = (def: PlantSpriteDef) =>
  plantToRects(def)
    .map((r) => `<path fill="${r.fill}" d="M${r.x} ${r.y}h${r.w}v1h${-r.w}z"/>`)
    .join('');

const urls = new WeakMap<PlantSpriteDef, string>();

/** The sprite as an image address, made once. */
export const spriteUrl = (def: PlantSpriteDef): string => {
  let url = urls.get(def);
  if (!url) {
    url = toUrl(def.rows[0].length, def.rows.length, rectMarkup(def));
    urls.set(def, url);
  }
  return url;
};

export interface RowTile {
  url: string;
  width: number;
  height: number;
}

/** Several sprites side by side as one image, to repeat along the ground. */
export const rowTile = (defs: PlantSpriteDef[], gap = 3): RowTile => {
  const height = Math.max(...defs.map((d) => d.rows.length));
  let x = 0;
  const parts = defs.map((def) => {
    const part = `<g transform="translate(${x} ${height - def.rows.length})">${rectMarkup(def)}</g>`;
    x += def.rows[0].length + gap;
    return part;
  });
  return { url: toUrl(x, height, parts.join('')), width: x, height };
};
