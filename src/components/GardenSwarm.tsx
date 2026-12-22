import { useEffect, useRef } from 'react';

import { PlotId } from '../game/config';
import { SPRITES, SPRITE_SIZE, butterflyPicture } from '../game/sprites';
import { wingHabit, wingPose } from '../game/wings';

/** Screen pixels per sprite pixel: smaller than the front row, for depth. */
const PIXEL = 1;
const ALPHA = 0.55;
/** Seconds a butterfly takes to settle for the night, or to take off. */
const SETTLE_SEC = 5;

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
const GardenSwarm = ({ ids, night }: { ids: string; night: boolean }) => {
  // A comma-separated list, so the swarm only restarts when releases change.
  const sprites = ids.split(',') as PlotId[];
  const ref = useRef<HTMLCanvasElement>(null);

  // Read as it draws, so nightfall settles the swarm instead of restarting it.
  const isNight = useRef(night);
  useEffect(() => {
    isNight.current = night;
  }, [night]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const flyers = (ids.split(',') as PlotId[]).map((id, i) => ({
      wings: wingsFor(id),
      byDay: wingHabit(i),
      byNight: wingHabit(i, true),
      x: noise(i, 1),
      // Resting ones settle low, among the flowers.
      low: 0.78 + noise(i, 2) * 0.22,
      high: noise(i, 2) * 0.85,
      phase: noise(i, 3) * Math.PI * 2,
      speed: 0.15 + noise(i, 4) * 0.25,
      // 1 once it has settled, 0 in the air.
      settled: wingHabit(i, isNight.current).resting ? 1 : 0,
    }));

    let frame = 0;
    let last = 0;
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
      const step = last ? Math.min(0.1, (now - last) / 1000) / SETTLE_SEC : 0;
      last = now;
      for (const f of flyers) {
        if (!f.wings) continue;
        const { frames, size } = f.wings;
        const habit = isNight.current ? f.byNight : f.byDay;
        const goal = habit.resting ? 1 : 0;
        f.settled = still
          ? goal
          : f.settled + Math.max(-step, Math.min(step, goal - f.settled));
        const air = 1 - f.settled;
        const pose = still
          ? 'open'
          : wingPose(air > 0 && habit.resting ? f.byDay : habit, t);
        const img = frames[pose === 'open' ? 0 : 1];
        const x = f.x * (w - size) + Math.sin(t * f.speed + f.phase) * 12 * air;
        const y =
          (f.high * air + f.low * f.settled) * (h - size) +
          Math.cos(t * f.speed * 1.3 + f.phase) * 6 * air;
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
