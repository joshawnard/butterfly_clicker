import React from 'react';

import { PlotId } from '../game/config';
import {
  PLANT_SPRITES,
  PLANT_SPRITE_SIZE,
  PlantRect,
  plantToRects,
} from '../game/plantSprites';

interface Props {
  id: PlotId;
  /** Screen pixels per sprite pixel; 2 makes a 32px plant. */
  pixel?: number;
  className?: string;
}

const rectCache = new Map<PlotId, PlantRect[]>();

const rectsFor = (id: PlotId): PlantRect[] => {
  let rects = rectCache.get(id);
  if (!rects) {
    rects = plantToRects(PLANT_SPRITES[id]);
    rectCache.set(id, rects);
  }
  return rects;
};

/** A host plant drawn as crisp SVG pixels. */
const PlantSprite = ({ id, pixel = 2, className }: Props) => {
  const px = PLANT_SPRITE_SIZE * pixel;
  return (
    <svg
      className={['psprite', className].filter(Boolean).join(' ')}
      viewBox="0 0 16 16"
      width={px}
      height={px}
      shapeRendering="crispEdges"
      aria-hidden
      data-plant={id}
    >
      {rectsFor(id).map((r) => (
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

export default PlantSprite;
