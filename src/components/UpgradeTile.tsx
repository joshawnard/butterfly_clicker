import React from 'react';

import { UPGRADES, UpgradeId } from '../game/config';
import { FLOWER_SPRITES } from '../game/flowerSprites';
import { MUSHROOM_SPRITES } from '../game/mushroomSprites';
import PixelSprite from './PixelSprite';

interface Props {
  id: UpgradeId;
  /** Screen pixels per sprite pixel; 2 makes a 32px picture. */
  pixel?: number;
}

/**
 * What an upgrade grows, on a patch of sky so pale petals and caps show in
 * either theme: a nectar blend's flower, edged in colour if it's Golden or
 * Aged, or a mushroom kind. Other upgrades have no picture.
 */
const UpgradeTile = ({ id, pixel = 2 }: Props) => {
  const { blend, mushroom } = UPGRADES[id];
  if (blend)
    return (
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
  if (mushroom)
    return (
      <span className="flower-tile" aria-hidden>
        <PixelSprite
          def={MUSHROOM_SPRITES[mushroom]}
          pixel={pixel}
          data={{ 'data-mushroom': mushroom }}
        />
      </span>
    );
  return null;
};

export default UpgradeTile;
