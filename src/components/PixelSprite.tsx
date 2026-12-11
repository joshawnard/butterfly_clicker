import React from 'react';

import { PlantRect, PlantSpriteDef, plantToRects } from '../game/plantSprites';

interface Props {
  def: PlantSpriteDef;
  /** Screen pixels per sprite pixel; 2 makes a 32px sprite. */
  pixel?: number;
  className?: string;
  /** Extra attributes, e.g. data-plant, for tests and styling. */
  data?: Record<`data-${string}`, string>;
}

const rectCache = new WeakMap<PlantSpriteDef, PlantRect[]>();

const rectsFor = (def: PlantSpriteDef): PlantRect[] => {
  let rects = rectCache.get(def);
  if (!rects) {
    rects = plantToRects(def);
    rectCache.set(def, rects);
  }
  return rects;
};

/**
 * A square palette sprite (16×16 plants and mushrooms, 24×24 wonders) drawn
 * as crisp SVG pixels; its size comes from the number of rows.
 */
const PixelSprite = ({ def, pixel = 2, className, data }: Props) => {
  const size = def.rows.length;
  const px = size * pixel;
  return (
    <svg
      className={['psprite', className].filter(Boolean).join(' ')}
      viewBox={`0 0 ${size} ${size}`}
      width={px}
      height={px}
      shapeRendering="crispEdges"
      aria-hidden
      {...data}
    >
      {rectsFor(def).map((r) => (
        <rect
          key={`${r.x},${r.y}`}
          x={r.x}
          y={r.y}
          width={r.w}
          height={1}
          fill={r.fill}
        />
      ))}
    </svg>
  );
};

export default PixelSprite;
