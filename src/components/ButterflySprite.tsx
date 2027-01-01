import type { CSSProperties } from 'react';
import {
  SPRITES,
  SPRITE_SIZE,
  butterflyPicture,
  type SpriteId,
  type WingFrame,
} from '../game/sprites';
import { goldenButterfly } from '../game/goldenArt';
import { aloftHabit, perchedHabit, wingHabit } from '../game/wings';
import SpritePicture from './SpritePicture';

type Frame = WingFrame;

interface Props {
  id: SpriteId;
  /** Frame to show when not animating. Defaults to `open`. */
  frame?: Frame;
  /** A few flaps now and then, gliding in between. */
  animate?: boolean;
  /** Which of a flock this is: each keeps its own time, and some rest. */
  seed?: number;
  /** Flapping in the air, or sitting on a plant with a rare flick of the
   *  wings. Without it, the seed decides. */
  at?: 'air' | 'plant';
  /** Most of a flock rests at night. */
  night?: boolean;
  /** Screen pixels per sprite pixel, before the species' size scale. */
  pixel?: number;
  /** Its golden version, from a golden chrysalis. */
  golden?: boolean;
  /** Rare "sighting" variant: pulsing hue/brightness glow. */
  shimmer?: boolean;
  className?: string;
  /** Extra inline style, e.g. a per-instance `animationDelay`. */
  style?: CSSProperties;
}

const Wings = ({
  id,
  frame,
  golden,
  className,
}: {
  id: SpriteId;
  frame: Frame;
  golden: boolean;
  className?: string;
}) => (
  <SpritePicture
    picture={(golden ? goldenButterfly : butterflyPicture)(id, frame)}
    className={className}
  />
);

export default function ButterflySprite({
  id,
  frame = 'open',
  animate = false,
  seed,
  at,
  night = false,
  pixel = 3,
  golden = false,
  shimmer = false,
  className,
  style,
}: Props) {
  const px = Math.round(SPRITE_SIZE * pixel * SPRITES[id].size);
  // On its own, a butterfly always flies: seeds that divide by 3 never rest.
  const which = seed ?? Object.keys(SPRITES).indexOf(id) * 3;
  const habit =
    at === 'air'
      ? aloftHabit(which)
      : at === 'plant'
        ? perchedHabit(which)
        : wingHabit(which, night && seed !== undefined);
  const flying = animate && !habit.resting;
  const perched = animate && at === 'plant';
  const classes = [
    'bsprite',
    flying && 'bsprite--animate',
    flying && at === 'air' && 'bsprite--aloft',
    perched && 'bsprite--perched',
    shimmer && 'bsprite--shimmer',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      className={classes}
      style={
        flying || perched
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
          <Wings
            id={id}
            golden={golden}
            frame="raised"
            className="bsprite-raised"
          />
          <Wings
            id={id}
            golden={golden}
            frame="open"
            className="bsprite-open"
          />
        </>
      ) : perched ? (
        <>
          <Wings
            id={id}
            golden={golden}
            frame={habit.resting === 'open' ? 'raised' : 'open'}
            className="bsprite-flick"
          />
          <Wings
            id={id}
            golden={golden}
            frame={habit.resting ?? 'closed'}
            className="bsprite-held"
          />
        </>
      ) : (
        <Wings
          id={id}
          golden={golden}
          frame={(animate && habit.resting) || frame}
        />
      )}
    </svg>
  );
}
