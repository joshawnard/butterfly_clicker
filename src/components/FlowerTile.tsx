import React from 'react';

import { BlendInfo } from '../game/config';
import { FLOWER_SPRITES } from '../game/flowerSprites';
import PixelSprite from './PixelSprite';

interface Props {
  blend: BlendInfo;
  /** Screen pixels per sprite pixel; 2 makes a 32px flower. */
  pixel?: number;
}

/**
 * A nectar blend's flower on a patch of sky, so white flowers show in either
 * theme. Golden and Aged blends get a coloured edge.
 */
const FlowerTile = ({ blend, pixel = 2 }: Props) => (
  <span
    className={`flower-tile ${blend.grade && `flower-${blend.grade.toLowerCase()}`}`.trim()}
    aria-hidden
  >
    <PixelSprite
      def={FLOWER_SPRITES[blend.flower]}
      pixel={pixel}
      data={{ 'data-flower': blend.flower }}
    />
  </span>
);

export default FlowerTile;
