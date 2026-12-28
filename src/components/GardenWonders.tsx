import React from 'react';

import { DeityId } from '../game/deities';
import WonderSprite from './WonderSprite';

interface Props {
  /** Every wonder ever finished, oldest first. */
  built: DeityId[];
  /** The deity you follow, and how much of their wonder is built, 0–1. */
  deity: DeityId | null;
  progress: number;
}

/**
 * The wonders on the horizon: each one you've finished stands for good, in
 * the order you built them, through new seasons and changes of deity. The one
 * you're on, or the latest, is nearest; the others are further off.
 */
const GardenWonders = ({ built, deity, progress }: Props) => {
  const rising = deity && progress > 0 && !built.includes(deity);
  const all = rising ? [...built, deity] : built;
  const near = deity && all.includes(deity) ? deity : all.at(-1);
  return all.map((id, place) => (
    <div
      key={id}
      aria-hidden
      className={`garden-wonder${id === near ? '' : ' is-far'}`}
      data-place={place}
      data-testid="garden-wonder"
      style={{ '--place': place } as React.CSSProperties}
    >
      <WonderSprite
        deity={id}
        pixel={id === near ? 3 : 2}
        progress={built.includes(id) ? 1 : progress}
      />
    </div>
  ));
};

export default GardenWonders;
