import React, { useMemo } from 'react';

import { DeityId } from '../game/deities';
import { WONDER_SPRITES, partialWonder } from '../game/deitySprites';
import PixelSprite from './PixelSprite';

interface Props {
  deity: DeityId;
  /** How much is built, 0–1. */
  progress: number;
  pixel?: number;
}

const WonderSprite = ({ deity, progress, pixel = 4 }: Props) => {
  const def = WONDER_SPRITES[deity];
  const size = def.rows.length;
  const complete = progress >= 1;
  const built = complete ? size : Math.floor(progress * size);
  // One sprite per built row count, so PixelSprite's cache stays useful.
  const drawn = useMemo(
    () => (built >= size ? def : partialWonder(def, built)),
    [def, built, size]
  );
  return (
    <div
      className={['wonder-sprite', complete && 'complete']
        .filter(Boolean)
        .join(' ')}
      data-testid={`wonder-sprite-${deity}`}
      data-built={built}
    >
      <PixelSprite def={drawn} pixel={pixel} />
    </div>
  );
};

export default WonderSprite;
