import type { CSSProperties } from 'react';
import {
  SPRITES,
  SPRITE_SIZE,
  frameToRects,
  type SpriteId,
  type SpriteRect,
} from '../game/sprites';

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

const rectCache = new Map<string, SpriteRect[]>();

function rectsFor(id: SpriteId, frame: Frame): SpriteRect[] {
  const key = `${id}:${frame}`;
  let rects = rectCache.get(key);
  if (!rects) {
    const def = SPRITES[id];
    rects = frameToRects(def[frame], def.palette);
    rectCache.set(key, rects);
  }
  return rects;
}

function FrameGroup({
  id,
  frame,
  className,
}: {
  id: SpriteId;
  frame: Frame;
  className?: string;
}) {
  return (
    <g className={className}>
      {rectsFor(id, frame).map((r) => (
        <rect
          key={`${r.x},${r.y}`}
          x={r.x}
          y={r.y}
          width={r.w}
          height={1}
          fill={r.fill}
        />
      ))}
    </g>
  );
}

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
      shapeRendering="crispEdges"
      aria-hidden
      data-sprite={id}
    >
      {animate ? (
        <>
          <FrameGroup id={id} frame="closed" className="bsprite-closed" />
          <FrameGroup id={id} frame="open" className="bsprite-open" />
        </>
      ) : (
        <FrameGroup id={id} frame={frame} />
      )}
    </svg>
  );
}
