import React, { useEffect, useRef, useState } from 'react';

import { useGame } from '../useGame';
import { caterpillarSprites } from '../game/caterpillarSprites';
import { chrysalisSprites } from '../game/chrysalisSprites';
import {
  STAGE,
  Spot,
  crawl,
  plotPlaces,
  treeShape,
  treeStage,
} from '../game/chrysalisTree';
import { treePicture } from '../game/chrysalisTreeArt';
import { CHRYSALIS, PLOTS, PLOT_IDS, PlotId } from '../game/config';
import { pictureOf } from '../game/pixelArt';
import { gardenIncome, readyChrysalises } from '../game/selectors';
import { butterflyPicture } from '../game/sprites';
import { IconText } from './Icon';
import { toCanvas } from './toCanvas';

/** Screen pixels per tree pixel. */
const PIXEL = 2;
/** Tree pixels of open sky above, for butterflies to leave through. */
const SKY = 30;
/** How close a click or a sweep must come, in tree pixels. */
const GRAB = 9;
/** A garden narrower than this gets the slimmer tree. */
const NARROW = 560;
/** Seconds to climb out, spread its wings and fly away. */
const FLY_SEC = 4.6;
/** Openings this close together share one counter. */
const TALLY_MS = 2_600;

type Art = Record<
  'caterpillar' | 'hanging' | 'ready' | 'open' | 'closed',
  HTMLCanvasElement | null
>;
const artCache = new Map<PlotId, Art>();
const artFor = (id: PlotId): Art => {
  let art = artCache.get(id);
  if (!art) {
    const [hanging, ready] = chrysalisSprites(id);
    const grown = caterpillarSprites(id);
    art = {
      caterpillar: toCanvas(pictureOf(grown[grown.length - 1])),
      hanging: toCanvas(pictureOf(hanging)),
      ready: toCanvas(pictureOf(ready)),
      open: toCanvas(butterflyPicture(id, 'open')),
      closed: toCanvas(butterflyPicture(id, 'closed')),
    };
    artCache.set(id, art);
  }
  return art;
};

let glow: HTMLCanvasElement | null = null;
/** The soft light behind a ready chrysalis, drawn once. */
const glowArt = () => {
  if (glow) return glow;
  glow = document.createElement('canvas');
  glow.width = glow.height = 48;
  const g = glow.getContext('2d');
  if (!g) return glow;
  const light = g.createRadialGradient(24, 24, 2, 24, 24, 24);
  light.addColorStop(0, 'rgba(255,240,170,.5)');
  light.addColorStop(1, 'rgba(255,240,170,0)');
  g.fillStyle = light;
  g.fillRect(0, 0, 48, 48);
  return glow;
};

/** What each of a plot's places on the tree is up to. */
interface Branch {
  ready: Set<number>;
  /** The place the next one is heading for, if there's room. */
  next: number | null;
  /** How far along that one is, 0–1, moving smoothly between ticks. */
  grown: number;
}

interface Flight {
  plot: PlotId;
  spot: Spot;
  /** Seconds since it was opened. */
  age: number;
}

interface Tally {
  key: number;
  butterflies: number;
  nectar: number;
  /** Percent across the tree. */
  x: number;
  y: number;
}

let tallySeq = 0;

const draw = (
  g: CanvasRenderingContext2D,
  art: HTMLCanvasElement | null,
  x: number,
  y: number,
  { rotate = 0, flip = 1, scale = 1 } = {}
) => {
  if (!art) return;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.rotate(rotate);
  g.scale(flip * scale, scale);
  g.drawImage(art, -Math.round(art.width / 2), -Math.round(art.height / 2));
  g.restore();
};

const seedOf = (plot: PlotId, slot: number) =>
  PLOT_IDS.indexOf(plot) * 7 + slot * 13;

/**
 * The tree in the middle of the Flower Garden. Each plot sends a caterpillar
 * across the grass, up the trunk and out along a bough, where it pupates and
 * ripens over 45 seconds. Ready ones glow: click one, or press and sweep over
 * several, and that plot's butterfly climbs out and flies away.
 */
const ChrysalisTree = () => {
  const { state, dispatch, fmt } = useGame();
  const { plots } = state;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const open = PLOT_IDS.filter((id) => plots[id].unlocked);
  const tree = treeShape(open.length, narrow);
  const branches = useRef(new Map<PlotId, Branch>());
  const flights = useRef<Flight[]>([]);
  const [tally, setTally] = useState<Tally | null>(null);
  const tallyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const spots = plotPlaces(tree);

  // Match the places on the tree to the game: which are ready, and which
  // the next caterpillar is making for.
  useEffect(() => {
    for (const id of PLOT_IDS) {
      const plot = plots[id];
      if (!plot.unlocked) {
        branches.current.delete(id);
        continue;
      }
      let branch = branches.current.get(id);
      const goal = 1 - plot.readyIn / CHRYSALIS.readySec;
      if (!branch) {
        branch = { ready: new Set(), next: null, grown: goal };
        branches.current.set(id, branch);
      }
      const count = readyChrysalises(plot);
      while (branch.ready.size > count) {
        branch.ready.delete([...branch.ready][0]);
      }
      while (branch.ready.size < count) {
        const slot =
          branch.next ??
          [0, 1, 2].find((s) => !branch.ready.has(s)) ??
          branch.ready.size;
        branch.ready.add(slot);
        branch.next = null;
      }
      const growing = count < CHRYSALIS.maxReady && plot.chrysalises >= 1;
      if (!growing) branch.next = null;
      else if (branch.next === null) {
        branch.next = [0, 1, 2].find((s) => !branch.ready.has(s)) ?? null;
        branch.grown = goal;
      }
      // Drift is smoothed over; a jump in time isn't.
      if (Math.abs(goal - branch.grown) > 1.5 / CHRYSALIS.readySec) {
        branch.grown = goal;
      }
    }
  }, [plots]);

  useEffect(() => {
    const scene = boxRef.current?.parentElement;
    if (!scene || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() =>
      setNarrow(scene.clientWidth < NARROW)
    );
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => clearTimeout(tallyTimer.current), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g) return;
    const still = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const wood = toCanvas(treePicture(tree));
    canvas.width = tree.width * PIXEL;
    canvas.height = (tree.height + SKY) * PIXEL;

    const drawGrowing = (
      id: PlotId,
      slot: number,
      q: number,
      ready: boolean,
      now: number
    ) => {
      const art = artFor(id);
      const spot = spots.get(id)?.[slot];
      if (!spot || !art.caterpillar || !art.hanging) return;
      const seed = seedOf(id, slot);
      if (q < STAGE.hang) {
        const at = crawl(tree, spot, q / STAGE.hang, seed);
        draw(g, art.caterpillar, at.x, at.y, {
          rotate: at.rotate,
          flip: at.face,
        });
        return;
      }
      g.fillStyle = '#f4efe0';
      g.fillRect(Math.round(spot.x) - 1, Math.round(spot.y), 3, 1);
      const long = spot.y + art.caterpillar.width / 2;
      const low = spot.y + art.hanging.height / 2 + 1;
      if (q < STAGE.pupate) {
        const curl = still ? 0 : Math.sin(now * 5 + seed) * 0.12;
        draw(g, art.caterpillar, spot.x, long, {
          rotate: Math.PI / 2 + curl,
        });
        return;
      }
      if (q < STAGE.chrysalis) {
        const shed = (q - STAGE.pupate) / (STAGE.chrysalis - STAGE.pupate);
        const curl = still ? 0 : Math.sin(now * 14) * 0.15;
        g.globalAlpha = 1 - shed;
        draw(g, art.caterpillar, spot.x, long, {
          rotate: Math.PI / 2 + curl,
          scale: 1 - shed * 0.3,
        });
        g.globalAlpha = shed;
        draw(g, art.hanging, spot.x, low);
        g.globalAlpha = 1;
        return;
      }
      if (ready) g.drawImage(glowArt(), spot.x - 11, spot.y - 4, 22, 22);
      // Now and then a ready one wriggles; the rest only sway.
      const wriggling = ready && Math.sin(now * 0.9 + seed) > 0.75;
      const swing = still
        ? 0
        : wriggling
          ? Math.sin(now * 16) * 0.16
          : Math.sin(now * 1.3 + seed) * 0.05;
      g.save();
      g.translate(Math.round(spot.x), Math.round(spot.y));
      g.rotate(swing);
      const drop = low - spot.y;
      draw(g, ready ? art.ready : art.hanging, 0, drop);
      if (!ready && q > STAGE.ripen) {
        g.globalAlpha = (q - STAGE.ripen) / (1 - STAGE.ripen);
        draw(g, art.ready, 0, drop);
        g.globalAlpha = 1;
      }
      g.restore();
    };

    const drawFlight = ({ plot, spot, age }: Flight) => {
      const art = artFor(plot);
      if (!art.hanging) return;
      // The empty case stays a moment, clear and pale.
      g.globalAlpha = Math.max(0, Math.min(0.55, 2.2 - age));
      draw(g, art.hanging, spot.x, spot.y + art.hanging.height / 2 + 1);
      g.globalAlpha = 1;
      if (age < 0.5) {
        draw(g, art.closed, spot.x, spot.y + 8 + age * 6, {
          scale: 0.4 + age,
        });
      } else if (age < 1.5) {
        const wings = Math.sin(age * 9) > 0 ? art.open : art.closed;
        draw(g, wings, spot.x, spot.y + 11);
      } else {
        const up = age - 1.5;
        const wings = Math.sin(age * 15) > 0 ? art.open : art.closed;
        g.globalAlpha = Math.max(0, Math.min(1, 3 - up));
        draw(
          g,
          wings,
          spot.x + spot.side * (Math.sin(up * 2.4) * 14 + up * 16),
          spot.y + 11 - up * up * 13 - up * 14
        );
        g.globalAlpha = 1;
      }
    };

    let frame = 0;
    let last = 0;
    let painted = 0;
    const loop = (ms: number) => {
      frame = requestAnimationFrame(loop);
      // Holding still, it only needs a look once a second.
      if (still && painted && ms - painted < 1000) return;
      painted = ms;
      const dt = last ? Math.min(1, (ms - last) / 1000) : 0;
      last = ms;
      const now = ms / 1000;
      g.setTransform(PIXEL, 0, 0, PIXEL, 0, 0);
      g.imageSmoothingEnabled = false;
      g.clearRect(0, 0, tree.width, tree.height + SKY);
      g.translate(0, SKY);
      // A little shade around its roots.
      g.fillStyle = 'rgba(28, 40, 14, 0.28)';
      g.beginPath();
      g.ellipse(
        tree.width / 2,
        tree.ground + 1,
        tree.trunk * 5,
        2.5,
        0,
        0,
        Math.PI * 2
      );
      g.fill();
      if (wood) g.drawImage(wood, 0, 0);
      for (const [id, branch] of branches.current) {
        branch.grown = Math.min(1, branch.grown + dt / CHRYSALIS.readySec);
        if (branch.next !== null) {
          const crawling = branch.grown < STAGE.hang;
          if (!(still && crawling))
            drawGrowing(id, branch.next, branch.grown, false, now);
        }
        for (const slot of branch.ready) drawGrowing(id, slot, 1, true, now);
      }
      for (const flight of flights.current) {
        flight.age += dt;
        if (!still) drawFlight(flight);
      }
      flights.current = flights.current.filter((f) => f.age < FLY_SEC);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [tree, spots]);

  const openOne = (plot: PlotId, slot?: number) => {
    const branch = branches.current.get(plot);
    const which = slot ?? [...(branch?.ready ?? [])][0];
    const spot = spots.get(plot)?.[which];
    if (!branch || !spot || !branch.ready.delete(which)) return;
    flights.current.push({ plot, spot, age: 0 });
    const butterflies = Math.max(
      1,
      plots[plot].chrysalises * CHRYSALIS.clickShare
    );
    const nectar = CHRYSALIS.clickBonusSec * gardenIncome(state);
    dispatch({ type: 'OPEN_CHRYSALIS', plot });
    setTally((t) => ({
      key: t?.key ?? ++tallySeq,
      butterflies: (t?.butterflies ?? 0) + butterflies,
      nectar: (t?.nectar ?? 0) + nectar,
      x: Math.min(80, Math.max(20, (spot.x / tree.width) * 100)),
      y: ((spot.y + SKY) / (tree.height + SKY)) * 100,
    }));
    clearTimeout(tallyTimer.current);
    tallyTimer.current = setTimeout(() => setTally(null), TALLY_MS);
  };

  /** The ready chrysalis nearest the pointer, if it's close enough. */
  const nearest = (e: React.PointerEvent<HTMLElement>) => {
    const box = boxRef.current?.getBoundingClientRect();
    if (!box?.width) return null;
    const x = ((e.clientX - box.left) / box.width) * tree.width;
    const y = ((e.clientY - box.top) / box.height) * (tree.height + SKY) - SKY;
    let found: { plot: PlotId; slot: number } | null = null;
    let closest = GRAB;
    for (const [plot, { ready }] of branches.current)
      for (const slot of ready) {
        const spot = spots.get(plot)?.[slot];
        if (!spot) continue;
        const away = Math.hypot(spot.x - x, spot.y + 7 - y);
        if (away < closest) {
          closest = away;
          found = { plot, slot };
        }
      }
    return found;
  };

  const reach = (e: React.PointerEvent<HTMLElement>, opening: boolean) => {
    const hit = nearest(e);
    e.currentTarget.style.cursor = hit ? 'pointer' : '';
    e.currentTarget.title = hit
      ? `${PLOTS[hit.plot].butterfly}: ready to open. Hold and sweep to open several.`
      : '';
    if (hit && opening) openOne(hit.plot, hit.slot);
  };

  return (
    <div
      className="chrysalis-tree"
      data-stage={treeStage(open.length)}
      data-testid="chrysalis-tree"
      ref={boxRef}
      style={{
        width: tree.width * PIXEL,
        height: (tree.height + SKY) * PIXEL,
      }}
    >
      <canvas ref={canvasRef} aria-hidden />
      <div
        aria-hidden
        className="chrysalis-reach"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          reach(e, true);
        }}
        onPointerMove={(e) => reach(e, e.buttons > 0)}
      />
      {/* For keyboards and screen readers: one button a plot. */}
      {open.map((id) => {
        const count = readyChrysalises(plots[id]);
        const spot = spots.get(id)?.[1];
        if (!count || !spot) return null;
        return (
          <button
            key={id}
            aria-label={`Open a ready ${PLOTS[id].butterfly} chrysalis${count > 1 ? ` (${count} waiting)` : ''}`}
            className="tree-ready"
            data-testid={`chrysalis-ready-${id}`}
            onClick={() => openOne(id)}
            style={{
              left: spot.x * PIXEL,
              top: (spot.y + SKY + 7) * PIXEL,
            }}
            type="button"
          />
        );
      })}
      {tally && (
        <span
          key={tally.key}
          aria-hidden
          className="tree-tally"
          data-testid="tree-tally"
          style={{ left: `${tally.x}%`, top: `${tally.y}%` }}
        >
          <IconText
            text={`+${fmt(tally.butterflies)} 🦋${tally.nectar >= 1 ? ` +${fmt(tally.nectar)} 🍯` : ''}`}
          />
        </span>
      )}
    </div>
  );
};

export default ChrysalisTree;
