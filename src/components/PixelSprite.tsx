import React from 'react';

import { pictureOf } from '../game/pixelArt';
import type { PlantSpriteDef } from '../game/plantSprites';
import SpritePicture from './SpritePicture';

interface Props {
  def: PlantSpriteDef;
  /** Screen pixels per sprite pixel; 2 makes a 32px sprite. */
  pixel?: number;
  className?: string;
  /** Extra attributes, e.g. data-plant, for tests and styling. */
  data?: Record<`data-${string}`, string>;
}

/**
 * A square palette sprite (16×16 plants and mushrooms, 24×24 wonders) drawn
 * as crisp pixels; its size comes from the number of rows.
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
      aria-hidden
      {...data}
    >
      <SpritePicture picture={pictureOf(def)} />
    </svg>
  );
};

export default PixelSprite;
