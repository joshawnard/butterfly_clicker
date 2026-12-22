import React, { useEffect, useRef } from 'react';

import { hazy, plantSpots, rowOf, soilGround, soilPatch } from '../game/bed';
import { PLOT_IDS, PlotId } from '../game/config';
import { pictureOf } from '../game/pixelArt';
import { PLANT_SPRITES } from '../game/plantSprites';
import type { Picture } from '../game/shading';

/** Screen pixels per sprite pixel in the back, middle and front rows. */
const ROW_PIXELS = {
  bed: [1.25, 1.5, 1.75],
  close: [2, 2.5, 3],
};
/** Plants further back fade a little. */
const ROW_HAZE = [0.22, 0.1, 0];
/** Screen pixels per painted pixel of soil. */
const SOIL_PIXEL = 3;
/** How much of the height the rows are spread over. */
const SPREAD = 0.36;
const GROW_MS = 380;

const toCanvas = ({ width, height, data }: Picture) => {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  const image = ctx.createImageData(width, height);
  image.data.set(data);
  ctx.putImageData(image, 0, 0);
  return c;
};

const rowCache = new Map<PlotId, (HTMLCanvasElement | null)[]>();
/** A plant as it looks in each row, drawn once. */
const plantRows = (plot: PlotId) => {
  let rows = rowCache.get(plot);
  if (!rows) {
    const picture = pictureOf(PLANT_SPRITES[plot]);
    rows = ROW_HAZE.map((h) => toCanvas(h ? hazy(picture, h) : picture));
    rowCache.set(plot, rows);
  }
  return rows;
};

interface Props {
  plot: PlotId;
  plants: number;
  /** A patch in the meadow, or the same bed seen close up. */
  view?: 'bed' | 'close';
}

/**
 * A plot's soil with one sprite for every plant in it, on a single canvas so
 * hundreds stay cheap. It is only redrawn when something is planted or its
 * size changes; new plants spring up.
 */
const PlantBed = ({ plot, plants, view = 'bed' }: Props) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef({ plot, plants });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const before =
      last.current.plot === plot
        ? Math.min(last.current.plants, plants)
        : plants;
    last.current = { plot, plants };
    const spots = plantSpots(plants);
    const rows = plantRows(plot);
    const pixels = ROW_PIXELS[view];
    let soil: HTMLCanvasElement | null = null;

    /** `grown` is how far the newest plants have sprung up, 0–1. */
    const paint = (grown: number) => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const ratio = window.devicePixelRatio || 1;
      if (
        !soil ||
        canvas.width !== Math.round(w * ratio) ||
        canvas.height !== Math.round(h * ratio)
      ) {
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        const across = Math.ceil(w / SOIL_PIXEL);
        soil = toCanvas(
          view === 'close'
            ? soilGround(across, Math.ceil((h * 0.7) / SOIL_PIXEL))
            : soilPatch(
                across,
                Math.round((h * 0.62) / SOIL_PIXEL),
                PLOT_IDS.indexOf(plot) * 13
              )
        );
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      if (soil) {
        const height = soil.height * SOIL_PIXEL;
        ctx.drawImage(soil, 0, h - height, soil.width * SOIL_PIXEL, height);
      }
      const inset = view === 'close' ? 0 : w * 0.05;
      const foot = h * 0.08;
      for (const spot of spots) {
        const row = rowOf(spot);
        const sprite = rows[row];
        if (!sprite) continue;
        const scale = pixels[row] * (spot.k >= before ? 0.3 + 0.7 * grown : 1);
        const width = sprite.width * pixels[row];
        const x = inset + spot.x * (w - inset * 2 - width) + width / 2;
        const y = h - foot - (1 - spot.depth) * h * SPREAD;
        ctx.drawImage(
          sprite,
          Math.round(x - (sprite.width * scale) / 2),
          Math.round(y - sprite.height * scale),
          Math.round(sprite.width * scale),
          Math.round(sprite.height * scale)
        );
      }
    };

    const still = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    let frame = 0;
    if (before < plants && !still) {
      const start = performance.now();
      const grow = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / GROW_MS));
        paint(1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(grow);
      };
      frame = requestAnimationFrame(grow);
    } else {
      paint(1);
    }
    if (typeof ResizeObserver === 'undefined')
      return () => cancelAnimationFrame(frame);
    const observer = new ResizeObserver(() => paint(1));
    observer.observe(canvas);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [plot, plants, view]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={`plant-bed plant-bed-${view}`}
      data-bed={plot}
      data-count={plants}
    />
  );
};

export default React.memo(PlantBed);
