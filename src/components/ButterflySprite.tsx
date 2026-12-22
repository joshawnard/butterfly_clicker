import type { CSSProperties } from 'react';
import {
  SPRITES,
  SPRITE_SIZE,
  butterflyPicture,
  type SpriteId,
} from '../game/sprites';
import SpritePicture from './SpritePicture';

type Frame = 'open' | 'closed';

interface Props {
  id: SpriteId;
  /** Frame to show when not animating. Defaults to `open`. */
  frame?: Frame;
  /** Flap between open and closed with a CSS steps() animation. */
  animate?: boolean;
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
  pixel = 3,
  shimmer = false,
  className,
  style,
}: Props) {
  const px = Math.round(SPRITE_SIZE * pixel * SPRITES[id].size);
  const classes = [
    'bsprite',
    animate && 'bsprite--animate',
    shimmer && 'bsprite--shimmer',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <svg
      className={classes}
      style={style}
      viewBox="0 0 16 16"
      width={px}
      height={px}
      aria-hidden
      data-sprite={id}
    >
      {animate ? (
        <>
          <Wings id={id} frame="closed" className="bsprite-closed" />
          <Wings id={id} frame="open" className="bsprite-open" />
        </>
      ) : (
        <Wings id={id} frame={frame} />
      )}
    </svg>
  );
}
