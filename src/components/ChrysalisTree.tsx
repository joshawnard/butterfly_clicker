import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { useGame } from '../useGame';
import { caterpillarSprites } from '../game/caterpillarSprites';
import { chrysalisSprites } from '../game/chrysalisSprites';
import {
  STAGE,
  Spot,
  crawl,
  goldenSpot,
  plotPlaces,
  trunkX,
  treeShape,
} from '../game/chrysalisTree';
import { treePicture } from '../game/chrysalisTreeArt';
import { phaseAt, shade } from '../game/daynight';
import { CHRYSALIS, PLOTS, PLOT_IDS, PlotId } from '../game/config';
import { pictureOf } from '../game/pixelArt';
import type { PlantSpriteDef } from '../game/plantSprites';
import { gardenIncome, readyChrysalises } from '../game/selectors';
import { butterflyPicture } from '../game/sprites';
import { BIRDS, SQUIRREL, birdsAt, squirrelAt } from '../game/treeLife';
import ButterflySprite from './ButterflySprite';
import GoldenChrysalis from './GoldenChrysalis';
import Icon from './Icon';
import { toCanvas } from './toCanvas';

/** Screen pixels per tree pixel. */
const PIXEL = 2;
/** Screen pixels from the foot of the tree to the foot of the garden. */
const FOOT = 2;
/** Until the garden has been measured. */
const FIRST_SIZE = { width: 520, height: 112 };
/** Its size when last seen, so it's right at once when you come back. */
let lastSize = FIRST_SIZE;
/** How close a click or a sweep must come, in tree pixels. */
const GRAB = 9;
/** Seconds to climb out, spread its wings and fly away. */
const FLY_SEC = 4.6;
/** Openings this close together share one counter. */
const TALLY_MS = 2_600;
/** The tree is painted with the light in this many places each side of
 *  overhead, and blended in between. */
const LIGHT_STEPS = 4;
/** How long it takes to flutter off afterwards. */
const TALLY_LEAVE_MS = 700;
/** Petals and sparkles thrown out with every opening. */
const MOTES = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2 + (i % 2) * 0.3;
  const far = 4 + (i % 3) * 0.9;
  return {
    '--dx': `${(Math.cos(angle) * far * 1.5).toFixed(2)}rem`,
    '--dy': `${(Math.sin(angle) * far * 0.75).toFixed(2)}rem`,
    '--turn': `${(i % 2 ? 1 : -1) * (160 + i * 20)}deg`,
    animationDelay: `${(i % 4) * 30}ms`,
  } as React.CSSProperties;
});

type Art = Record<
  'caterpillar' | 'hanging' | 'ready' | 'open' | 'closed' | 'raised',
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
      raised: toCanvas(butterflyPicture(id, 'raised')),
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
  light.addColorStop(0, 'rgba(255,240,170,.36)');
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
  /** Percent across the garden, and pixels down it. */
  x: number;
  y: number;
  /** Openings so far: each sets it hopping again. */
  count: number;
  /** The latest to fly. */
  plot: PlotId;
  leaving: boolean;
}

/** Text whose letters hop one after another. */
const Hopping = ({ text }: { text: string }) => (
  <span>
    {[...text].map((ch, i) => (
      <b key={i} style={{ animationDelay: `${i * 35}ms` }}>
        {ch}
      </b>
    ))}
  </span>
);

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

const spriteOf = (def: PlantSpriteDef) => {
  let art = lifeCache.get(def);
  if (!art) {
    art = toCanvas(pictureOf(def));
    lifeCache.set(def, art);
  }
  return art;
};
const lifeCache = new Map<PlantSpriteDef, HTMLCanvasElement | null>();

/** The clock on the wall, so birds keep coming at their own pace. */
const wallClock = () => Date.now() / 1000;

/**
 * The oak at the left of the Flower Garden, and the bough it holds out over
 * it. Each plot sends a caterpillar across the grass, up the trunk and out
 * along the bough, where it pupates and ripens over 45 seconds. Ready ones
 * glow: click one, or press and sweep over several, and that plot's butterfly
 * climbs out and flies away. Birds and a squirrel keep the tree company.
 */
const ChrysalisTree = () => {
  const { state, dispatch, fmt } = useGame();
  const { plots } = state;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(lastSize);
  const open = PLOT_IDS.filter((id) => plots[id].unlocked);
  const tree = useMemo(
    () => treeShape(open.length, size.width, size.height),
    [open.length, size]
  );
  const branches = useRef(new Map<PlotId, Branch>());
  const flights = useRef<Flight[]>([]);
  const [tally, setTally] = useState<Tally | null>(null);
  const tallyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const spots = useMemo(() => plotPlaces(tree), [tree]);
  const gold = useMemo(() => goldenSpot(tree), [tree]);
  const seed = state.gardenSeed;
  const night = phaseAt(state.clock).phase === 'night';
  // Read as it draws, so the light moves without starting the loop again.
  const sun = useRef(0);
  useLayoutEffect(() => {
    sun.current = shade(state.clock).lean;
  }, [state.clock]);

  // Match the places on the tree to the game: which are ready, and which
  // the next caterpillar is making for.
  useLayoutEffect(() => {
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

  useLayoutEffect(() => {
    const scene = boxRef.current?.parentElement;
    if (!scene || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      // In steps, so dragging the window's edge doesn't repaint every pixel.
      const width = Math.ceil(scene.clientWidth / PIXEL / 8) * 8;
      const height = Math.ceil((scene.clientHeight - FOOT) / PIXEL / 2) * 2;
      if (width <= 0 || height <= 60) return;
      lastSize = { width, height };
      setSize((s) =>
        s.width === width && s.height === height ? s : { width, height }
      );
    };
    // At once, so it never shows at the wrong size first.
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(scene);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => clearTimeout(tallyTimer.current), []);

  // Before the page is shown, so the tree is never missing for a moment.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g) return;
    const still = window.matchMedia?.(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    const woods = new Map<number, HTMLCanvasElement | null>();
    /** The tree with the light at one step, painted when it's first needed. */
    const woodAt = (step: number) => {
      if (!woods.has(step))
        woods.set(step, toCanvas(treePicture(tree, step / LIGHT_STEPS)));
      return woods.get(step);
    };
    /** Where the light is now. The moon takes over from the sun on the other
     *  side of the sky, so it glides across rather than jumping. */
    let light = sun.current;
    const drawWood = (dt: number) => {
      light += (sun.current - light) * (still ? 1 : Math.min(1, dt * 0.4));
      const at = light * LIGHT_STEPS;
      const step = Math.min(LIGHT_STEPS - 1, Math.floor(at));
      const first = woodAt(step);
      if (first) g.drawImage(first, 0, 0);
      if (at - step < 0.02) return;
      const next = woodAt(step + 1);
      if (!next) return;
      g.globalAlpha = Math.min(1, at - step);
      g.drawImage(next, 0, 0);
      g.globalAlpha = 1;
    };
    canvas.width = tree.width * PIXEL;
    canvas.height = tree.height * PIXEL;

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
      // Its pad of silk, spun on the bark, holds it by the tail.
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
        const wings = Math.sin(age * 9) > 0 ? art.open : art.raised;
        draw(g, wings, spot.x, spot.y + 11);
      } else {
        const up = age - 1.5;
        const wings = Math.sin(age * 15) > 0 ? art.open : art.raised;
        g.globalAlpha = Math.max(0, Math.min(1, 3 - up));
        draw(
          g,
          wings,
          spot.x + spot.side * (Math.sin(up * 2.4) * 12 + up * 18),
          // Out from under the bough, and down over the garden.
          spot.y + 11 + up * 13 + Math.sin(up * 4) * 4
        );
        g.globalAlpha = 1;
      }
    };

    const drawLife = (t: number) => {
      const squirrel = squirrelAt(t, seed, night);
      const { x: hx, y: hy, rx, ry } = tree.hollow;
      if (squirrel?.kind === 'running') {
        if (!still)
          draw(
            g,
            spriteOf(SQUIRREL.running),
            trunkX(tree, hy - squirrel.up) + 1,
            hy - squirrel.up - Math.abs(Math.sin(squirrel.up * 0.6)),
            { rotate: -Math.PI / 2 }
          );
      } else if (squirrel) {
        const art = spriteOf(SQUIRREL.peeking);
        if (art) {
          g.save();
          g.beginPath();
          // It comes up from inside, so the foot of the hollow hides it.
          g.rect(hx - 20, hy - 30, 40, 30 + ry);
          g.clip();
          const rise = still ? 1 : squirrel.out;
          const y = hy + ry + 1 + (1 - rise) * art.height - art.height / 2;
          draw(g, art, hx + squirrel.face * (rx > 4 ? 0 : 1), y, {
            flip: squirrel.face,
          });
          g.restore();
        }
      }
      for (const bird of birdsAt(tree, t, seed, night)) {
        const { perched, flying } = BIRDS[bird.id];
        if (bird.flying) {
          if (still) continue;
          const wings = flying[Math.sin(t * 26) > 0 ? 0 : 1];
          draw(g, spriteOf(wings), bird.x, bird.y - 5, { flip: bird.face });
          continue;
        }
        const art = spriteOf(perched);
        if (!art) continue;
        // The woodpecker is drawn as it clings, facing the trunk.
        const flip = bird.id === 'woodpecker' ? 1 : bird.face;
        const peck = bird.pecking && !still ? 1 : 0;
        draw(g, art, bird.x - peck, bird.y + 1 - art.height / 2, { flip });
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
      g.clearRect(0, 0, tree.width, tree.height);
      drawWood(dt);
      drawLife(wallClock());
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
  }, [tree, spots, seed, night]);

  /** As far down as any chrysalis hangs. */
  const lowest =
    Math.max(...open.flatMap((id) => spots.get(id)!.map((s) => s.y))) + 15;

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
    setTally((last) => {
      // One that's on its way out isn't added to.
      const t = last?.leaving ? null : last;
      return {
        key: t?.key ?? ++tallySeq,
        butterflies: (t?.butterflies ?? 0) + butterflies,
        nectar: (t?.nectar ?? 0) + nectar,
        x: Math.min(85, Math.max(15, (spot.x / tree.width) * 100)),
        // Under them all, so it never hides one that's still to open.
        y: lowest * PIXEL,
        count: (t?.count ?? 0) + 1,
        plot,
        leaving: false,
      };
    });
    clearTimeout(tallyTimer.current);
    tallyTimer.current = setTimeout(() => {
      setTally((t) => t && { ...t, leaving: true });
      tallyTimer.current = setTimeout(() => setTally(null), TALLY_LEAVE_MS);
    }, TALLY_MS);
  };

  /** The pointer's place on the tree, in tree pixels. */
  const pointAt = (e: React.PointerEvent<HTMLElement>) => {
    const box = boxRef.current?.getBoundingClientRect();
    if (!box?.width) return null;
    return {
      x: (e.clientX - box.left) / PIXEL,
      y: tree.height - (box.bottom - e.clientY) / PIXEL,
    };
  };

  /** The ready chrysalis nearest the pointer, if it's close enough. */
  const nearest = ({ x, y }: { x: number; y: number }) => {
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

  /** The name of the bird or squirrel under the pointer. */
  const visitor = ({ x, y }: { x: number; y: number }) => {
    const t = wallClock();
    const { hollow } = tree;
    if (
      squirrelAt(t, seed, night)?.kind === 'peeking' &&
      Math.hypot(hollow.x - x, hollow.y - y) < 9
    )
      return SQUIRREL.name;
    const bird = birdsAt(tree, t, seed, night).find(
      (b) => Math.hypot(b.x - x, b.y - 6 - y) < 9
    );
    return bird ? BIRDS[bird.id].name : '';
  };

  const reach = (e: React.PointerEvent<HTMLElement>, opening: boolean) => {
    const at = pointAt(e);
    if (!at) return;
    const hit = nearest(at);
    e.currentTarget.style.cursor = hit ? 'pointer' : '';
    e.currentTarget.title = hit
      ? `${PLOTS[hit.plot].butterfly}: ready to open. Hold and sweep to open several.`
      : visitor(at);
    if (hit && opening) openOne(hit.plot, hit.slot);
  };

  return (
    <div
      className="chrysalis-tree"
      data-stage={tree.stage}
      data-testid="chrysalis-tree"
      ref={boxRef}
    >
      <i
        className="ground-shade tree-shade"
        style={
          {
            '--root': `${trunkX(tree, tree.ground) * PIXEL}px`,
            '--roots': `${tree.half * 2 * PIXEL}px`,
          } as React.CSSProperties
        }
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        style={{ width: tree.width * PIXEL, height: tree.height * PIXEL }}
      />
      <div
        aria-hidden
        className="chrysalis-reach"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          reach(e, true);
        }}
        onPointerMove={(e) => reach(e, e.buttons > 0)}
        style={{ height: lowest * PIXEL }}
      />
      <div
        aria-hidden
        className="trunk-reach"
        onPointerMove={(e) => reach(e, false)}
        style={{ width: (tree.trunk + tree.half + 8) * PIXEL }}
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
              top: (spot.y + 7) * PIXEL,
            }}
            type="button"
          />
        );
      })}
      <GoldenChrysalis
        pixel={tree.width < 280 ? 3 : 4}
        x={gold.x * PIXEL}
        y={gold.y * PIXEL}
      />
      {tally && (
        <span
          key={tally.key}
          aria-hidden
          className={`tree-tally${tally.leaving ? ' is-leaving' : ''}`}
          data-testid="tree-tally"
          style={{ left: `${tally.x}%`, top: tally.y }}
        >
          {!tally.leaving && (
            <span key={`motes-${tally.count}`} className="tally-motes">
              {MOTES.map((style, i) => (
                <i key={i} style={style} />
              ))}
            </span>
          )}
          <span key={tally.count} className="tally-sign">
            <Hopping text={`+${fmt(tally.butterflies)}`} />
            <ButterflySprite id={tally.plot} pixel={1.5} />
            {tally.nectar >= 1 && (
              <>
                <Hopping text={`+${fmt(tally.nectar)}`} />
                <Icon char="🍯" />
              </>
            )}
          </span>
        </span>
      )}
    </div>
  );
};

export default ChrysalisTree;
