import React from 'react';

import { PlotId } from '../game/config';
import { PLANT_SPRITES } from '../game/plantSprites';
import PixelSprite from './PixelSprite';

interface Props {
  id: PlotId;
  /** Screen pixels per sprite pixel; 2 makes a 32px plant. */
  pixel?: number;
  className?: string;
}

/** A host plant drawn as crisp SVG pixels. */
const PlantSprite = ({ id, pixel, className }: Props) => (
  <PixelSprite
    def={PLANT_SPRITES[id]}
    pixel={pixel}
    className={className}
    data={{ 'data-plant': id }}
  />
);

export default PlantSprite;
