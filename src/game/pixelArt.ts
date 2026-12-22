// Helpers for original pixel art drawn as text, and for turning any palette
// sprite into one cached image, so a screen full of them stays cheap.

import { PlantSpriteDef, SOIL } from './plantSprites';
import { Picture, paint, sideBySide, toPng } from './shading';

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

const pictures = new WeakMap<PlantSpriteDef, Picture>();

/** The sprite's finished picture, made once. */
export const pictureOf = (def: PlantSpriteDef): Picture => {
  let picture = pictures.get(def);
  if (!picture) {
    picture = paint(def.rows, { ...SOIL, ...def.palette });
    pictures.set(def, picture);
  }
  return picture;
};

const urls = new WeakMap<Picture, string>();

/** A finished picture as an image address, made once. */
export const pictureUrl = (picture: Picture): string => {
  let url = urls.get(picture);
  if (!url) urls.set(picture, (url = toPng(picture)));
  return url;
};

/** The sprite as an image address. */
export const spriteUrl = (def: PlantSpriteDef): string =>
  pictureUrl(pictureOf(def));

export interface RowTile {
  url: string;
  width: number;
  height: number;
}

/** Several sprites side by side as one image, to repeat along the ground. */
export const rowTile = (defs: PlantSpriteDef[], gap = 3): RowTile => {
  const picture = sideBySide(defs.map(pictureOf), gap);
  const { width, height } = picture;
  return { url: pictureUrl(picture), width, height };
};
