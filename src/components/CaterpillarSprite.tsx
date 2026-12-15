import React from 'react';

import { PlantSpriteDef, plantToRects } from '../game/plantSprites';

const rectCache = new WeakMap<
  PlantSpriteDef,
  ReturnType<typeof plantToRects>
>();

/** A wide, low pixel sprite (caterpillars), drawn as crisp SVG pixels. */
const CaterpillarSprite = ({
  def,
  pixel = 2,
  style,
}: {
  def: PlantSpriteDef;
  pixel?: number;
  style?: React.CSSProperties;
}) => {
  let rects = rectCache.get(def);
  if (!rects) {
    rects = plantToRects(def);
    rectCache.set(def, rects);
  }
  const w = def.rows[0].length;
  const h = def.rows.length;
  return (
    <svg
      className="csprite"
      viewBox={`0 0 ${w} ${h}`}
      width={w * pixel}
      height={h * pixel}
      shapeRendering="crispEdges"
      style={style}
      aria-hidden
      data-instar={def.name}
    >
      {rects.map((r) => (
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

export default CaterpillarSprite;
