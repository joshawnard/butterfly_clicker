import React from 'react';

import type { PlantSpriteDef } from '../game/plantSprites';
import SpriteImg from './SpriteImg';

interface Props {
  def: PlantSpriteDef;
  count: number;
  /** Seconds for one piece to cross the scene. */
  seconds: number;
  pixel?: number;
  className?: string;
}

/** Rain, snow, leaves or petals drifting down over the scene. */
const Falling = ({ def, count, seconds, pixel = 2, className = '' }: Props) => (
  <div className={`falling ${className}`.trim()} aria-hidden>
    {Array.from({ length: count }, (_, i) => (
      <SpriteImg
        key={i}
        def={def}
        pixel={pixel}
        style={{
          left: `${(i * 61.8 + 3) % 100}%`,
          animationDelay: `${-((i * 0.37 * seconds) % seconds)}s`,
          animationDuration: `${seconds * (0.85 + ((i * 7) % 5) * 0.08)}s`,
        }}
      />
    ))}
  </div>
);

export default React.memo(Falling);
