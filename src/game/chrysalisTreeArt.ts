// Paints the chrysalis tree: a white oak, with a pale, mossy trunk, long
// limbs that climb out of its sides, and lobed leaves lying over one another.
// Everything is lit from the upper left. The gaps between the boughs are left
// open, so the garden shows through.

import { TreeShape, boughY, middle } from './chrysalisTree';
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
const MOSS = ramp('#3d4a3c', '#56683f', '#748a48', '#96a95a', '#b9c878');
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

const pictures = new Map<TreeShape, Picture>();

/** The tree itself. Painted once for each shape. */
export const treePicture = (tree: TreeShape): Picture => {
  const cached = pictures.get(tree);
  if (cached) return cached;
  const { width, height, ground, top, trunk, leaf } = tree;
  const data = new Uint8ClampedArray(width * height * 4);
  const mid = middle(tree);
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const put = (x: number, y: number, [r, g, b]: Rgb) => {
    const px = Math.round(x);
    const py = Math.round(y);
    if (px < 0 || py < 0 || px >= width || py >= height) return;
    data.set([r, g, b, 255], (py * width + px) * 4);
  };
  const dot = (x: number, y: number, colours: Rgb[], light: number) =>
    put(
      x,
      y,
      colours[Math.max(0, Math.min(colours.length - 1, Math.round(light)))]
    );

  /** A rounded mass of leaves, each leaf a dab two or three pixels long. */
  const clump = (
    x: number,
    y: number,
    r: number,
    colours: Rgb[],
    { lift = 0, sparks = 0 } = {}
  ) => {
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
      const light =
        most * (0.5 - down * 0.38 - across * 0.2) + (rnd() - 0.5) * 1.5 + lift;
      const spark = rnd() < sparks && light > most * 0.45;
      const tone = spark
        ? SPARKS[Math.floor(rnd() * SPARKS.length)]
        : colours[Math.max(0, Math.min(most, Math.round(light)))];
      put(px, py, tone);
      if (spark) continue;
      const lean = rnd() < 0.5 ? 1 : -1;
      put(px + 1, py, tone);
      dot(px + lean, py + 1, colours, light - 1);
      if (rnd() < 0.5) dot(px, py - 1, colours, light + 0.8);
    }
  };

  /** One oak leaf, with its own shadow so it stands off the ones behind. */
  const oakLeaf = (x: number, y: number, colours: Rgb[], light: number) => {
    const rows = OAK_LEAVES[Math.floor(rnd() * OAK_LEAVES.length)];
    const left = x - rows[0].length / 2;
    const up = y - rows.length / 2;
    const each = (draw: (px: number, py: number, rib: boolean) => void) =>
      rows.forEach((row, j) =>
        [...row].forEach((ch, i) => {
          if (ch !== '.') draw(left + i, up + j, ch === '|');
        })
      );
    each((px, py) => dot(px + 1, py + 1, colours, light - 2.6));
    each((px, py, rib) => dot(px, py, colours, rib ? light + 0.9 : light));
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
      const light =
        most * (0.52 - down * 0.32 - across * 0.17) + (rnd() - 0.5) + lift;
      const lit = rnd() < sparks && light > most * 0.45;
      oakLeaf(
        x + across * r * 1.5,
        y + down * r * 0.85,
        lit ? TURNING : colours,
        lit ? 3 : light
      );
    }
  };

  /** A limb from one point to another, thinning as it goes. */
  const limb = (
    points: (u: number) => [number, number],
    steps: number,
    thick: (u: number) => number,
    shade = 0
  ) => {
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const [x, y] = points(u);
      const t = thick(u);
      for (let j = 0; j < t; j++) {
        const v = t <= 1 ? 0.4 : j / (t - 1);
        const grain = Math.sin(i * 0.55 + j * 2.1) * 0.6;
        const light = 5.2 - v * 4.2 + grain + (rnd() - 0.5) * 1.1 - shade;
        // Moss grows along the top of the old wood near the trunk.
        const mossy = j === 0 && t > 2.5 && Math.sin(i * 0.31) > 0.1;
        dot(x, y - t / 2 + j, mossy ? MOSS : BARK, mossy ? light - 1.6 : light);
      }
    }
  };

  const widest = Math.max(...tree.boughs.map((b) => b.reach));
  /** The top of the crown: a low, broad dome. */
  const dome = (dx: number) =>
    1 + (Math.abs(dx) / widest) ** 1.9 * (tree.boughs.at(-1)!.to + 1);

  // Limbs on the far side, climbing away from us.
  for (const [lean, from, to] of [
    [-0.42, 0.5, 0.12],
    [0.34, 0.42, 0.06],
    [-0.16, 0.3, 0.02],
  ]) {
    const y0 = top + (ground - top) * from;
    const y1 = top + (ground - top) * to;
    limb(
      (u) => [mid + lean * widest * u ** 1.2, y0 + (y1 - y0) * u],
      Math.round(Math.abs(lean) * widest + (y0 - y1)),
      (u) => 1 + trunk * 0.5 * (1 - u),
      1.6
    );
  }

  // The near limbs. The trunk is painted over where they begin, so they
  // come out of its sides rather than across it.
  tree.boughs.forEach(({ reach }, b) => {
    for (const side of [-1, 1] as const) {
      const at = (u: number): [number, number] => [
        mid + side * u * reach,
        boughY(tree, b, side, u),
      ];
      // Twigs reach up from it into the leaves.
      for (let along = 0.24; along < 0.95; along += 0.14 + rnd() * 0.08) {
        const [x0, y0] = at(along);
        const up = leaf * (1.1 + rnd() * 0.5);
        limb(
          (u) => [x0 + side * u * up * 0.9, y0 - u * up],
          Math.round(up * 1.4),
          () => 1.4,
          0.8
        );
      }
      limb(at, reach * 1.4, (u) => 1.6 + trunk * 1.05 * (1 - u) ** 1.5);
    }
  });

  // The trunk: broad roots, a slight waist, and thinner towards the crown.
  for (let y = top + 2; y <= ground + 2; y++) {
    const down = (y - top) / (ground - top);
    const flare = Math.max(0, down - 0.8) / 0.2;
    const half = trunk * (0.42 + down * 0.72) + flare ** 2.4 * trunk * 1.25;
    const sway = Math.sin(y * 0.09) * trunk * 0.14;
    // Roots part as they meet the grass.
    for (let x = -half; x <= half; x++) {
      const v = x / half;
      if (y > ground && Math.sin(x * 1.1) < 0.1) continue;
      const ridge = Math.sin(x * 1.75 + Math.sin(y * 0.16) * 1.6);
      const crack = ridge < -0.72 && Math.sin(y * 0.5 + x) > -0.5;
      const round = 4.3 - (v + 0.35) ** 2 * 3 - Math.max(0, v) * 0.9;
      const light = round + ridge * 0.8 + (rnd() - 0.5) * 0.9;
      const mossy =
        (flare > 0.1 && v < 0.35 && rnd() < flare * 0.55) ||
        (v < -0.45 && Math.sin(y * 0.33) > 0.55);
      dot(
        mid + x + sway,
        y,
        mossy ? MOSS : BARK,
        (crack ? light - 1.8 : light) - (mossy ? 0.6 : 0)
      );
    }
  }
  // An old knot, as oaks have.
  if (trunk > 4) {
    const y = tree.boughs[0].from + (ground - tree.boughs[0].from) * 0.34;
    for (const [dx, dy, l] of [
      [-1, -1, 1],
      [0, -1, 0],
      [1, -1, 1],
      [-2, 0, 2],
      [-1, 0, 0],
      [0, 0, 0],
      [1, 0, 0],
      [2, 0, 5],
      [-1, 1, 4],
      [0, 1, 5],
      [1, 1, 5],
    ])
      dot(mid + 1 + dx, y + dy, BARK, l);
  }

  // Leaves on the near limbs, above where the chrysalises hang: uneven
  // masses with a gap here and there, and a full one at each tip.
  tree.boughs.forEach(({ reach }, b) => {
    for (const side of [-1, 1] as const) {
      let i = trunk * 2.8 + rnd() * leaf;
      while (i < reach + 2) {
        const u = Math.min(1, i / reach);
        const tip = u > 0.88;
        const r = leaf * (tip ? 1.02 : 0.5 + rnd() ** 1.4 * 0.75);
        const colours = LEAVES[Math.floor(rnd() * 3)];
        const x = mid + side * i;
        const y = boughY(tree, b, side, u) - r - 1;
        oakClump(x, y, r, colours, { sparks: 0.05, lift: -0.7 });
        // A smaller tuft on its sunny shoulder.
        if (rnd() < 0.7)
          oakClump(x - r * 0.7, y - r * 0.55, r * 0.6, colours, {
            sparks: 0.08,
            lift: 0.5,
          });
        i += r * (1.15 + rnd() * 0.75) + (rnd() < 0.18 ? leaf * 0.9 : 0);
      }
    }
  });
  // The crown: big billows in shade behind, then bright ones in front.
  for (const { across, drop, size, lift, gap } of [
    { across: 0.92, drop: 6, size: 1.15, lift: -0.8, gap: 1.05 },
    { across: 0.8, drop: 2, size: 1.05, lift: 0, gap: 1.15 },
    { across: 0.66, drop: 8, size: 0.8, lift: 0.3, gap: 1.7 },
  ]) {
    const span = tree.boughs.at(-1)!.reach * across;
    for (let dx = -span; dx <= span; dx += leaf * gap * (0.7 + rnd() * 0.6)) {
      const r = leaf * size * (0.75 + rnd() * 0.5);
      // Never below the top bough, where chrysalises hang.
      const floor = boughY(
        tree,
        tree.boughs.length - 1,
        dx < 0 ? -1 : 1,
        Math.min(1, Math.abs(dx) / tree.boughs.at(-1)!.reach)
      );
      oakClump(
        mid + dx,
        Math.min(floor - r - 1, dome(dx) + leaf + drop * (0.6 + rnd() * 0.6)),
        r,
        LEAVES[Math.floor(rnd() * 3)],
        { sparks: 0.05, lift }
      );
    }
  }

  const picture = { width, height, data };
  pictures.set(tree, picture);
  return picture;
};
