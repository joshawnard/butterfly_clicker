import React from 'react';

import { pictureOf } from '../game/pixelArt';
import type { PlantSpriteDef } from '../game/plantSprites';
import SpritePicture from './SpritePicture';

/** A wide, low pixel sprite (caterpillars), drawn as crisp pixels. */
const CaterpillarSprite = ({
  def,
  pixel = 2,
  style,
}: {
  def: PlantSpriteDef;
  pixel?: number;
  style?: React.CSSProperties;
}) => {
  const w = def.rows[0].length;
  const h = def.rows.length;
  return (
    <svg
      className="csprite"
      viewBox={`0 0 ${w} ${h}`}
      width={w * pixel}
      height={h * pixel}
      style={style}
      aria-hidden
      data-instar={def.name}
    >
      <rect
        className="caterpillar-shade"
        x={1}
        y={h - 1}
        width={w - 2}
        height={2}
      />
      <SpritePicture picture={pictureOf(def)} />
    </svg>
  );
};

export default CaterpillarSprite;
