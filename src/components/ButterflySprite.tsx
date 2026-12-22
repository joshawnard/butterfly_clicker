import type { CSSProperties } from 'react';
import {
  SPRITES,
  SPRITE_SIZE,
  butterflyPicture,
  type SpriteId,
} from '../game/sprites';
import { wingHabit } from '../game/wings';
import SpritePicture from './SpritePicture';

type Frame = 'open' | 'closed';

interface Props {
  id: SpriteId;
  /** Frame to show when not animating. Defaults to `open`. */
  frame?: Frame;
  /** A few flaps now and then, gliding in between. */
  animate?: boolean;
  /** Which of a flock this is: each keeps its own time, and some rest. */
  seed?: number;
  /** Most of a flock rests at night. */
  night?: boolean;
  /** Screen pixels per sprite pixel, before the species' size scale. */
  pixel?: number;
  /** Rare "sighting" variant: pulsing hue/brightness glow. */
  shimmer?: boolean;
  className?: string;
  /** Extra inline style, e.g. a per-instance `animationDelay`. */
  style?: CSSProperties;
}

const Wings = ({
  id,
  frame,
  className,
}: {
  id: SpriteId;
  frame: Frame;
  className?: string;
}) => (
  <SpritePicture picture={butterflyPicture(id, frame)} className={className} />
);

export default function ButterflySprite({
  id,
  frame = 'open',
  animate = false,
  seed,
  night = false,
  pixel = 3,
  shimmer = false,
  className,
  style,
}: Props) {
  const px = Math.round(SPRITE_SIZE * pixel * SPRITES[id].size);
  // On its own, a butterfly always flies: seeds that divide by 3 never rest.
  const habit = wingHabit(
    seed ?? Object.keys(SPRITES).indexOf(id) * 3,
    night && seed !== undefined
  );
  const flying = animate && !habit.resting;
  const classes = [
    'bsprite',
    flying && 'bsprite--animate',
    shimmer && 'bsprite--shimmer',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      className={classes}
      style={
        flying
          ? ({
              '--wing-cycle': `${habit.cycle.toFixed(2)}s`,
              '--wing-delay': `${-habit.offset.toFixed(2)}s`,
              ...style,
            } as CSSProperties)
          : style
      }
      viewBox="0 0 16 16"
      width={px}
      height={px}
      aria-hidden
      data-sprite={id}
    >
      {flying ? (
        <>
          <Wings id={id} frame="closed" className="bsprite-closed" />
          <Wings id={id} frame="open" className="bsprite-open" />
        </>
      ) : (
        <Wings id={id} frame={(animate && habit.resting) || frame} />
      )}
    </svg>
  );
}
