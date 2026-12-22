import { useEffect, useRef } from 'react';

import { PlotId } from '../game/config';
import { SPRITES, SPRITE_SIZE, butterflyPicture } from '../game/sprites';

/** Screen pixels per sprite pixel: smaller than the front row, for depth. */
const PIXEL = 1;
const ALPHA = 0.55;

interface Wings {
  /** Open, then closed, as drawn. */
  frames: [HTMLCanvasElement, HTMLCanvasElement];
  /** Size on screen. */
  size: number;
}
const wingCache = new Map<PlotId, Wings>();

/** Both wing frames of a species, drawn once. */
const wingsFor = (id: PlotId): Wings | null => {
  const cached = wingCache.get(id);
  if (cached) return cached;
  const draw = (frame: 'open' | 'closed') => {
    const { width, height, data } = butterflyPicture(id, frame);
    const c = document.createElement('canvas');
    c.width = width;
    c.height = height;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    const image = ctx.createImageData(width, height);
    image.data.set(data);
    ctx.putImageData(image, 0, 0);
    return c;
  };
  const open = draw('open');
  const closed = draw('closed');
  if (!open || !closed) return null;
  const wings: Wings = {
    frames: [open, closed],
    size: Math.round(SPRITE_SIZE * PIXEL * SPRITES[id].size),
  };
  wingCache.set(id, wings);
  return wings;
};

/** Deterministic 0–1 noise, so the swarm doesn't reshuffle on re-render. */
const noise = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * The background swarm: every butterfly past the front row, small and pale,
 * drifting on one canvas so hundreds stay cheap. Holds still for reduced
 * motion.
 */
const GardenSwarm = ({ ids }: { ids: string }) => {
  // A comma-separated list, so the swarm only restarts when releases change.
  const sprites = ids.split(',') as PlotId[];
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const flyers = (ids.split(',') as PlotId[]).map((id, i) => ({
      wings: wingsFor(id),
      x: noise(i, 1),
      y: noise(i, 2),
      phase: noise(i, 3) * Math.PI * 2,
      speed: 0.3 + noise(i, 4) * 0.4,
    }));

    let frame = 0;
    const draw = (now: number) => {
      const ratio = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * ratio || canvas.height !== h * ratio) {
        canvas.width = w * ratio;
        canvas.height = h * ratio;
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = ALPHA;
      const t = still ? 0 : now / 1000;
      for (const f of flyers) {
        if (!f.wings) continue;
        const { frames, size } = f.wings;
        const wing = still ? 0 : Math.floor(t * 4 + f.phase) % 2;
        const img = frames[wing];
        const x = f.x * (w - size) + Math.sin(t * f.speed + f.phase) * 12;
        const y = f.y * (h - size) + Math.cos(t * f.speed * 1.3 + f.phase) * 6;
        ctx.drawImage(img, Math.round(x), Math.round(y), size, size);
      }
      if (!still) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [ids]);

  return (
    <canvas
      ref={ref}
      className="garden-swarm"
      data-testid="garden-swarm"
      data-count={sprites.length}
      aria-hidden
    />
  );
};

export default GardenSwarm;
