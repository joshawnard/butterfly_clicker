import React from 'react';

import {
  PLANT_SPRITE_SIZE,
  PlantRect,
  PlantSpriteDef,
  plantToRects,
} from '../game/plantSprites';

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

/** A 16×16 palette sprite (plants, mushrooms) drawn as crisp SVG pixels. */
const PixelSprite = ({ def, pixel = 2, className, data }: Props) => {
  const px = PLANT_SPRITE_SIZE * pixel;
  return (
    <svg
      className={['psprite', className].filter(Boolean).join(' ')}
      viewBox="0 0 16 16"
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
