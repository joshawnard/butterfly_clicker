// Paints the chrysalis tree: a white oak with a pale, mossy trunk, a hollow
// in it, and a long bough under lobed leaves lying over one another. Leaves
// grow only along its limbs, so the trunk stays bare. The light can come from
// anywhere across the sky, and changes only the shading, never the shape.

import {
  TreeShape,
  boughThick,
  boughY,
  perches,
  trunkX,
  twigThick,
  twigY,
} from './chrysalisTree';
import type { Picture } from './shading';

type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const ramp = (...hexes: string[]) => hexes.map(rgb);

// Each from shade to light. Shade leans to plum and blue, light to gold.
const BARK = ramp(
  '#3f3140',
  '#5a4650',
  '#77615f',
  '#947e70',
  '#b19c84',
  '#cfbd9e',
  '#e4d7b8'
);
/** The same wood where it's warmer, cooler, or silvered with age. */
const BARKS = [
  BARK,
  ramp(
    '#4a2f3a',
    '#6b4540',
    '#8d6248',
    '#ad8054',
    '#c99f6c',
    '#e0c08c',
    '#f0dbb0'
  ),
  ramp(
    '#363550',
    '#4d4b66',
    '#696678',
    '#868289',
    '#a5a19f',
    '#c5c1b6',
    '#dedacb'
  ),
  ramp(
    '#3a3a3c',
    '#524f46',
    '#6f6b54',
    '#8e8866',
    '#aca67e',
    '#c9c39a',
    '#dfdab6'
  ),
];
/** Red, green and blue to add here and there: ochre, rose, lilac, olive, teal
 *  and peach, with some left plain. */
const BARK_TOUCHES: Rgb[] = [
  [0, 0, 0],
  [18, 5, -16],
  [16, -8, 0],
  [-4, -7, 18],
  [-10, 7, -12],
  [-15, 4, 10],
  [22, 8, -4],
];
/** Yellow, blue-green, olive, mint, and now and then a rusty one. */
const LEAF_TOUCHES: Rgb[] = [
  [0, 0, 0],
  [24, 12, -14],
  [-16, 0, 22],
  [12, -8, -10],
  [-6, 14, 10],
  [-10, -8, 14],
  [30, -4, -6],
];
/** Pale scabs of lichen. */
const LICHEN = ramp('#5f7f78', '#83a596', '#a9c7ae', '#cfe0c2');
/** Inside the hollow. */
const DARK = ramp('#1f1728', '#2f2338', '#463248');
const MOSS = ramp('#3d4a3c', '#56683f', '#748a48', '#96a95a', '#b9c878');
/** The same, yellower and drier. */
const MOSSES = [
  MOSS,
  ramp('#4a4a34', '#6a6a3a', '#8f8c44', '#b3ab58', '#d2c97c'),
];
const LEAVES = [
  ramp(
    '#1f4650',
    '#28604f',
    '#37794c',
    '#53934a',
    '#7bad4c',
    '#a9c758',
    '#d6de7c'
  ),
  // Bluer and yellower trees-within-the-tree, so no two clumps match.
  ramp(
    '#21405a',
    '#29605f',
    '#36806a',
    '#4f9c69',
    '#76b56d',
    '#a5cb79',
    '#d3e19a'
  ),
  ramp(
    '#33472f',
    '#4a6134',
    '#66803a',
    '#889d42',
    '#aeb94d',
    '#d0cf62',
    '#ecdf8c'
  ),
];
LEAVES.push(
  ramp(
    '#1d3f63',
    '#1f5f74',
    '#2c8078',
    '#46a07a',
    '#74bd7c',
    '#a8d688',
    '#dceba4'
  ),
  ramp(
    '#4a3350',
    '#5c5442',
    '#6f7a3c',
    '#8da044',
    '#b0be50',
    '#d3d566',
    '#f0e896'
  )
);
/** Leaves on the turn. */
const TURNING = ramp('#7f7436', '#a18f3e', '#c2ab4b', '#dcc763', '#efe293');
/** Specks that caught the light. */
const SPARKS = ramp('#f2e58f', '#e8cf72', '#c9e39a', '#8fd0a8');

/**
 * White oak leaves, a few pixels of them: lobes down both sides of a pale
 * midrib. `#` is leaf, `|` the rib.
 */
const OAK_LEAVES = [
  ['..#..', '.#|#.', '..|#.', '##|##', '.#|..', '##|##', '..|..'],
  ['...##.', '.###|#', '..#|#.', '##|##.', '#|##..', '|.#...'],
  ['.#.#..', '######', '|||||#', '.#####', '..#.#.'],
].flatMap((rows) => [rows, rows.map((row) => [...row].reverse().join(''))]);

/**
 * The tree itself, with the sun or moon anywhere from 1, low on the left,
 * through 0, overhead, to -1, low on the right.
 */
export const treePicture = (tree: TreeShape, sun = 1): Picture => {
  const { width, height, ground, trunk, half } = tree;
  const data = new Uint8ClampedArray(width * height * 4);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const put = (x: number, y: number, [r, g, b]: Rgb) => {
    const px = Math.round(x);
    const py = Math.round(y);
    if (px < 0 || py < 0 || px >= width || py >= height) return;
    data.set([r, g, b, 255], (py * width + px) * 4);
  };
  /** Steady noise from 0 to 1 for a place, the same whatever the light. */
  const speck = (x: number, y: number, salt: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  /** Touches of colour fall in little clusters: long ones up the trunk, wide
   *  ones along a limb, and round ones in the leaves. */
  let grain: [number, number] = [2, 2];
  let touches = LEAF_TOUCHES;
  /** A shade from a ramp, or partway to the next, leaning a little warmer,
   *  cooler or greener from one cluster to the next. */
  const dot = (x: number, y: number, colours: Rgb[], light: number) => {
    const px = Math.round(x);
    const py = Math.round(y);
    const cx = Math.floor((px + py * 0.35) / grain[0]);
    const cy = Math.floor((py + (cx % 3)) / grain[1]);
    const most = colours.length - 1;
    const at = Math.max(
      0,
      Math.min(most, light + (speck(px, py, 1) - 0.5) * 0.9)
    );
    const step = Math.min(most - 1, Math.floor(at));
    // Halves, not a smooth blend, so it still looks picked from a palette.
    const part = Math.round((at - step) * 2) / 2;
    const touch = touches[Math.floor(speck(cx, cy, 2) * touches.length)];
    const much = 0.55 + speck(cx, cy, 3) * 0.75;
    const [a, b] = [colours[step], colours[step + 1]];
    put(
      px,
      py,
      a.map((c, i) => c + (b[i] - c) * part + touch[i] * much) as Rgb
    );
  };

  /** A rounded mass of leaves, each leaf a dab two or three pixels long. */
  const clump = (
    x: number,
    y: number,
    r: number,
    colours: Rgb[],
    { lift = 0, sparks = 0 } = {}
  ) => {
    grain = [2, 2];
    touches = LEAF_TOUCHES;
    const wide = r * 1.55;
    const most = colours.length - 1;
    const dabs = Math.round(r * r * 3.6);
    for (let i = 0; i < dabs; i++) {
      // Shaded underside first, so lit leaves lie over it.
      const down = 1 - (i / dabs) * 2;
      const across = (rnd() * 2 - 1) * Math.sqrt(1 - down * down * 0.92);
      const edge = 0.86 + rnd() * 0.2;
      const px = x + across * wide * edge;
      const py = y + down * r * edge;
      const plain =
        most * (0.5 - down * 0.38 + Math.max(0, down - 0.72) * 0.9) +
        (rnd() - 0.5) * 1.5 +
        lift;
      const light = plain - most * across * 0.24 * sun;
      // Whatever the light, the same leaves fall in the same places.
      const spark = rnd() < sparks && plain > most * 0.45;
      if (spark) {
        put(px, py, SPARKS[Math.floor(rnd() * SPARKS.length)]);
        continue;
      }
      dot(px, py, colours, light);
      const lean = rnd() < 0.5 ? 1 : -1;
      dot(px + 1, py, colours, light);
      dot(px + lean, py + 1, colours, light - 1);
      if (rnd() < 0.5) dot(px, py - 1, colours, light + 0.8);
    }
  };

  /** Which way small shadows fall. */
  const away = Math.abs(sun) < 0.3 ? 0 : Math.sign(sun);

  /** One oak leaf, with its own shadow so it stands off the ones behind. */
  const oakLeaf = (x: number, y: number, colours: Rgb[], light: number) => {
    const rows = OAK_LEAVES[Math.floor(rnd() * OAK_LEAVES.length)];
    const left = x - rows[0].length / 2;
    const up = y - rows.length / 2;
    // Now and then a leaf is a shade bluer or yellower than its clump.
    const tint =
      rnd() < 0.3 ? LEAVES[Math.floor(rnd() * LEAVES.length)] : colours;
    const each = (draw: (px: number, py: number, rib: boolean) => void) =>
      rows.forEach((row, j) =>
        [...row].forEach((ch, i) => {
          if (ch !== '.') draw(left + i, up + j, ch === '|');
        })
      );
    each((px, py) => dot(px + away, py + 1, colours, light - 2.6));
    each((px, py, rib) =>
      dot(
        px,
        py,
        colours === TURNING ? colours : tint,
        // One half of a leaf always tilts more to the light.
        light + (rib ? 0.9 : (px - x) * -0.14 * (sun || 0.5))
      )
    );
  };

  /** A clump with oak leaves lying over it and poking out at its edges. */
  const oakClump = (
    x: number,
    y: number,
    r: number,
    colours: Rgb[],
    { lift = 0, sparks = 0 } = {}
  ) => {
    clump(x, y, r * 0.88, colours, { lift: lift - 0.9 });
    const most = colours.length - 1;
    const count = Math.max(3, Math.round((r * r) / 4.2));
    for (let i = 0; i < count; i++) {
      const down = 1 - ((i + 0.5) / count) * 2;
      const across = (rnd() * 2 - 1) * Math.sqrt(1 - down * down * 0.9);
      const plain = most * (0.52 - down * 0.32) + (rnd() - 0.5) + lift;
      const light = plain - most * across * 0.21 * sun;
      const lit = rnd() < sparks && plain > most * 0.45;
      oakLeaf(
        x + across * r * 1.5,
        y + down * r * 0.85,
        lit ? TURNING : colours,
        lit ? 3 : light
      );
    }
  };

  /**
   * How light a round branch or trunk is, `v` across it from -1 to 1, with
   * the light `toward` the -1 side by as much as 1, or the other by -1. It's
   * brightest a little in from the lit edge and turns through a soft core
   * shadow well short of the far one. Past the core the sky and grass throw
   * light back. Both edges stay lighter than the core, or they'd look like
   * drawn outlines; lit from straight ahead there's hardly a core at all.
   */
  const roundness = (v: number, toward: number) => {
    const low = Math.abs(toward);
    const x = toward < 0 ? -v : v;
    const lit = 4.7 - (x + 0.4 * low) ** 2 * (1.3 + 1.1 * low);
    const at = 0.72 - 0.24 * low;
    const core = -1.5 * low * Math.exp(-(((x - at) / 0.27) ** 2));
    const bounce = 2.3 * low * Math.max(0, (x - at - 0.1) / 0.42) ** 1.2;
    return lit + core + bounce;
  };
  /** What's across a limb runs from top to bottom, and the sky is always
   *  above it. */
  const fromAbove = 0.9;
  /** Which wood this is: broad patches that run with the grain. */
  const barkAt = (along: number, across: number) => {
    const n =
      Math.sin(along * 0.083 + across * 0.9) +
      Math.sin(along * 0.031 - across * 0.55 + 2) +
      (rnd() - 0.5) * 1.5;
    return n > 1.15
      ? BARKS[1]
      : n < -1.1
        ? BARKS[2]
        : n < -0.45
          ? BARKS[3]
          : BARK;
  };

  /** A limb from one point to another, thinning as it goes. */
  const limb = (
    points: (u: number) => [number, number],
    steps: number,
    thick: (u: number) => number,
    shade = 0
  ) => {
    grain = [3, 1];
    touches = BARK_TOUCHES;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const [x, y] = points(u);
      const t = thick(u);
      for (let j = 0; j < t; j++) {
        const v = t <= 1.5 ? -0.2 : (j / Math.ceil(t - 1)) * 2 - 1;
        const grain = Math.sin(i * 0.55 + j * 2.1) * 0.5;
        const light =
          roundness(v, fromAbove) + grain + (rnd() - 0.5) * 0.9 - shade;
        // Moss grows along the top of the old wood.
        const mossy = j === 0 && t > 2.5 && Math.sin(i * 0.31) > 0.1;
        const scab =
          t > 5 &&
          v < 0.2 &&
          Math.sin(i * 0.17) * Math.sin(i * 0.41 + j) > 0.86;
        if (mossy) dot(x, y - t / 2 + j, MOSS, light - 1.2);
        else if (scab) dot(x, y - t / 2 + j, LICHEN, light - 2);
        else dot(x, y - t / 2 + j, barkAt(i, j * 0.4), light);
      }
    }
  };

  const size = half / 11;
  const some = () => LEAVES[Math.floor(rnd() * LEAVES.length)];

  // Limbs that climb out of view, each with leaves towards its end only.
  for (const { side, from, to, out, thick } of [
    { side: -1, from: 44, to: 9, out: 46, thick: 9 },
    { side: 1, from: 25, to: 3, out: 40, thick: 6 },
  ]) {
    const at = (u: number): [number, number] => [
      trunk + side * u * out,
      from + (to - from) * (1 - (1 - u) ** 1.7),
    ];
    limb(at, out * 1.8, (u) => size * thick * (1 - u * 0.6), 0.6);
    for (let u = 0.55; u <= 1.05; u += 0.13) {
      const [x, y] = at(Math.min(1, u));
      const r = 4.5 + rnd() * 2.5;
      oakClump(x + side * r, y - r * 0.5, r, some(), {
        sparks: 0.05,
        lift: -0.3,
      });
    }
  }

  // The bough, with twigs, then leaves in two rows along the top of it.
  const long = tree.reach - trunk;
  const bare = perches(tree).map((p) => p.x);
  const leafy = (x: number, r: number) =>
    x - r * 1.5 > trunk + half + 7 &&
    bare.every((p) => Math.abs(p - x) > 8 + r * 1.2);
  for (let x = trunk + half + 12; x < tree.reach - 4; x += 7 + rnd() * 6) {
    const r = 5 + rnd() * 3.5;
    if (!leafy(x, r)) continue;
    const y = boughY(tree, x);
    limb(
      (u) => [x - 3 + u * 4, y - u * r],
      r * 1.4,
      () => 1.4,
      0.8
    );
    oakClump(x, y - r - 2 - rnd() * 3, r, some(), {
      sparks: 0.05,
      lift: -0.4,
    });
  }
  limb(
    (u) => [trunk + u * long, boughY(tree, trunk + u * long)],
    long * 1.4,
    (u) => boughThick(tree, trunk + u * long)
  );
  for (let x = trunk + half + 16; x < tree.reach; x += 14 + rnd() * 12) {
    const r = 3.2 + rnd() * 2;
    if (!leafy(x, r)) continue;
    oakClump(x, boughY(tree, x) - r - 2, r, some(), { sparks: 0.06 });
  }
  // A last tuft to finish it, while its end is still in view.
  oakClump(tree.reach + 1, boughY(tree, tree.reach) - 2, 6, some(), {
    sparks: 0.05,
  });

  // Twigs under it, each with a tuft at its end.
  for (const twig of tree.twigs) {
    const run = twig.to - twig.from;
    limb(
      (u) => [twig.from + u * run, twigY(tree, twig, twig.from + u * run)],
      run * 1.4,
      (u) => twigThick(twig, twig.from + u * run)
    );
    oakClump(twig.to + 1, twigY(tree, twig, twig.to) - 1, 3.6, some(), {
      sparks: 0.05,
    });
  }

  // The trunk, over the ends of its limbs, so they come out of its sides.
  const fork = boughY(tree, trunk);
  grain = [1.5, 3];
  touches = BARK_TOUCHES;
  for (let y = 0; y <= ground + 2; y++) {
    const down = y / ground;
    const flare = Math.max(0, down - 0.74) / 0.26;
    const wide =
      half * (0.82 + down * 0.28) +
      flare ** 2.4 * half * 1.35 +
      // It swells where the limbs join.
      Math.exp(-(((y - fork) / 11) ** 2)) * size * 2.5;
    const cx = trunkX(tree, y);
    for (let x = -wide; x <= wide; x++) {
      const v = x / wide;
      // Roots part as they meet the grass.
      if (y > ground && Math.sin(x * 0.9) < 0.1) continue;
      const ridge = Math.sin(x * 1.3 + Math.sin(y * 0.11) * 1.8);
      const crack = ridge < -0.74 && Math.sin(y * 0.4 + x) > -0.5;
      // The leaves and the bough throw shade on it; the shade fades below.
      const under =
        1.3 * Math.exp(-y / 9) +
        (v > -0.2 ? 0.9 * Math.exp(-(((y - fork - 13) / 6) ** 2)) : 0);
      const light =
        roundness(v, sun) +
        ridge * 0.65 +
        (rnd() - 0.5) * 0.8 -
        (crack ? 1.4 : 0) -
        under;
      const mossy =
        (flare > 0.1 && v < 0.35 && rnd() < flare * 0.5) ||
        // Ragged patches down one side, with bark showing through.
        Math.sin(y * 0.21) - (v + 0.75) * 1.6 + (rnd() - 0.5) * 1.1 > 0.6;
      const scab =
        v < 0.4 &&
        Math.sin(y * 0.23 + x * 0.4) * Math.sin(x * 0.7 - y * 0.09) > 0.88;
      if (mossy)
        dot(cx + x, y, rnd() < 0.3 ? MOSSES[1] : MOSSES[0], light - 0.8);
      else if (scab) dot(cx + x, y, LICHEN, light - 2);
      else dot(cx + x, y, barkAt(y, x * 0.35), light);
    }
  }

  // The hollow: a lip of new bark round a dark hole, lit along the bottom.
  const { x: hx, y: hy, rx, ry } = tree.hollow;
  for (let y = -ry - 2; y <= ry + 2; y++)
    for (let x = -rx - 2; x <= rx + 2; x++) {
      const inside = Math.hypot(x / rx, y / ry);
      const lip = Math.hypot(x / (rx + 1.6), y / (ry + 1.6));
      if (inside <= 1) dot(hx + x, hy + y, DARK, 0.4 + (y / ry) * 0.9);
      else if (lip <= 1)
        dot(hx + x, hy + y, BARK, y > 0 ? 5.4 : 2 - x * 0.2 * sun);
    }

  return { width, height, data };
};
