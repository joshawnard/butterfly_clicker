import React from 'react';

import { spriteUrl } from '../game/pixelArt';
import type { PlantSpriteDef } from '../game/plantSprites';

interface Props {
  def: PlantSpriteDef;
  /** Screen pixels per sprite pixel. */
  pixel?: number;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
  /** Extra attributes for tests and styling. */
  data?: Record<`data-${string}`, string>;
}

/**
 * A palette sprite as one image, whatever its shape. Lighter on the page than
 * PixelSprite, so it suits crowds; decorative, so it's hidden from readers.
 */
const SpriteImg = ({
  def,
  pixel = 2,
  className,
  style,
  title,
  data,
}: Props) => (
  <img
    alt=""
    aria-hidden
    className={['simg', className].filter(Boolean).join(' ')}
    draggable={false}
    height={def.rows.length * pixel}
    src={spriteUrl(def)}
    style={style}
    title={title}
    width={def.rows[0].length * pixel}
    {...data}
  />
);

export default SpriteImg;
