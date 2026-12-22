// The village seen from above at an angle. Each building is a small model of
// coloured cubes, drawn from one viewpoint in one light, so they all sit
// together however many crowd the scene.

import type { BuildingId } from './config';
import type { PlantSpriteDef } from './plantSprites';

/** Cubes by place: x runs down to the right, y down to the left, z up. */
type Model = Map<string, string>;
type Paint = string | ((x: number, y: number, z: number) => string);

const SIZE = 14;
const at = (x: number, y: number, z: number) => `${x},${y},${z}`;

const build = (make: (b: Builder) => void): Model => {
  const model: Model = new Map();
  make(new Builder(model));
  return model;
};

class Builder {
  private model: Model;
  constructor(model: Model) {
    this.model = model;
  }

  put(x: number, y: number, z: number, paint: Paint) {
    const colour = typeof paint === 'string' ? paint : paint(x, y, z);
    if (colour) this.model.set(at(x, y, z), colour);
  }

  /** Repaints cubes that are there already: doors, windows, trim. */
  mark(x: number, y: number, z: number, colour: string) {
    if (this.model.has(at(x, y, z))) this.model.set(at(x, y, z), colour);
  }

  /** From one corner to the other, both included. */
  box([x0, y0, z0]: number[], [x1, y1, z1]: number[], paint: Paint) {
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++)
        for (let z = z0; z <= z1; z++) this.put(x, y, z, paint);
  }

  /** A round tower about (c, c), as wide at each height as `radius` says. */
  round(
    c: number,
    [z0, z1]: number[],
    radius: number | ((z: number) => number),
    paint: Paint
  ) {
    for (let z = z0; z <= z1; z++) {
      const r = typeof radius === 'number' ? radius : radius(z);
      for (let x = 0; x <= c + r; x++)
        for (let y = 0; y <= c + r; y++)
          if (Math.hypot(x - c, y - c) <= r) this.put(x, y, z, paint);
    }
  }

  /** A pitched roof whose ridge runs along x, over the box given. */
  gable([x0, y0]: number[], [x1, y1]: number[], z: number, paint: Paint) {
    for (let i = 0; y0 + i <= y1 - i; i++)
      this.box([x0, y0 + i, z + i], [x1, y1 - i, z + i], paint);
  }

  /** A roof that slopes in on all four sides. */
  hip([x0, y0]: number[], [x1, y1]: number[], z: number, paint: Paint) {
    for (let i = 0; x0 + i <= x1 - i && y0 + i <= y1 - i; i++)
      this.box([x0 + i, y0 + i, z + i], [x1 - i, y1 - i, z + i], paint);
  }
}

const channel = (hex: string, i: number) =>
  parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
/** Lighter above 1, darker below. */
const tone = (hex: string, by: number) =>
  '#' +
  [0, 1, 2]
    .map((i) => {
      const v = channel(hex, i);
      return Math.round(by > 1 ? v + (255 - v) * (by - 1) : v * by)
        .toString(16)
        .padStart(2, '0');
    })
    .join('');

const KEYS = [
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
];

/** Draws a model: tops catch the light, right-hand sides are in shade. */
const view = (name: string, model: Model): PlantSpriteDef => {
  const cubes = [...model].map(([key, colour]) => {
    const [x, y, z] = key.split(',').map(Number);
    return { x, y, z, colour };
  });
  cubes.sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z) || a.z - b.z);

  const pixels = new Map<string, string>();
  for (const { x, y, z, colour } of cubes) {
    const left = x - y;
    const top = Math.floor((x + y) / 2) - z;
    const lit = tone(colour, 1.16);
    pixels.set(`${left},${top}`, lit);
    pixels.set(`${left + 1},${top}`, lit);
    pixels.set(`${left},${top + 1}`, colour);
    pixels.set(`${left + 1},${top + 1}`, tone(colour, 0.76));
  }

  const spots = [...pixels.keys()].map((k) => k.split(',').map(Number));
  const xs = spots.map(([x]) => x);
  const ys = spots.map(([, y]) => y);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
  const palette: Record<string, string> = {};
  const keyOf = new Map<string, string>();
  const rows: string[] = [];
  for (let y = y0; y <= y1; y++) {
    let row = '';
    for (let x = x0; x <= x1; x++) {
      const colour = pixels.get(`${x},${y}`);
      if (colour && !keyOf.has(colour)) {
        const key = KEYS[keyOf.size];
        keyOf.set(colour, key);
        palette[key] = colour;
      }
      row += colour ? keyOf.get(colour) : '.';
    }
    rows.push(row);
  }
  return { name, palette, rows };
};

const WOOD = '#a87343';
const DARK_WOOD = '#6b4528';
const HOLLOW = '#3c2616';
const STONE = '#a9b0b5';
const DARK_STONE = '#858e96';
const PLASTER = '#f3e3c2';
const RED = '#cf4a34';
const DARK_RED = '#aa3626';
const GRASS = '#6cae4a';
const DARK_GRASS = '#548f3c';
const LEAF = '#8cc75c';
const WATER = '#4aa8e8';
const GLINT = '#bfe6fb';
const GLOW = '#ffd36b';
const AMBER = '#f0901e';

/** Every other course a little darker, like tiles, planks or stones. */
const courses =
  (light: string, dark: string, every = 2) =>
  (_x: number, _y: number, z: number) =>
    z % every === 0 ? light : dark;
const checks =
  (light: string, dark: string) => (x: number, y: number, z: number) =>
    (x + y + z) % 3 === 0 ? dark : light;

/** A door on the left-hand front, and a lit window on the right-hand one. */
const doorAndWindow = (b: Builder, x: number, y: number, side: number) => {
  for (let z = 1; z <= 4; z++)
    for (let dx = 0; dx < 3; dx++) b.mark(x + dx, y, z, DARK_WOOD);
  b.mark(x + 2, y, 2, GLOW);
  for (let z = 3; z <= 4; z++)
    for (let dy = 0; dy < 2; dy++) b.mark(side, x + 1 + dy, z, GLOW);
};

const chimney = (b: Builder, x: number, y: number, top: number) =>
  b.box([x, y, 6], [x + 1, y + 1, top], courses(STONE, DARK_STONE));

const mound = (z: number) => Math.sqrt(Math.max(0, 1 - (z / 8.5) ** 2)) * 6.8;
const turf = (x: number, y: number, z: number) =>
  (x * 5 + y * 3 + z * 7) % 11 === 0
    ? LEAF
    : (x * 3 + y * 7 + z) % 5 === 0
      ? DARK_GRASS
      : GRASS;

const MODELS: Record<BuildingId, (b: Builder) => void> = {
  leafTent: (b) => {
    b.round(
      6,
      [0, 11],
      (z) => 5.6 - z * 0.48,
      (x, y, z) =>
        (x + y * 2 + z) % 4 === 0 ? DARK_GRASS : z > 9 ? LEAF : GRASS
    );
    for (let z = 0; z <= 5; z++)
      for (let x = 6 - Math.ceil((5 - z) / 2); x <= 6 + (5 - z) / 2; x++)
        for (let y = 7; y < 13; y++) b.mark(x, y, z, HOLLOW);
    b.box([6, 6, 12], [6, 6, 13], DARK_WOOD);
  },
  gnomeHut: (b) => {
    b.box([1, 1, 0], [10, 10, 0], courses(STONE, DARK_STONE));
    b.box([1, 1, 1], [10, 10, 7], PLASTER);
    doorAndWindow(b, 4, 10, 10);
    b.hip([0, 0], [11, 11], 8, courses(RED, DARK_RED));
    chimney(b, 2, 6, 14);
  },
  toadstoolCottage: (b) => {
    b.round(6, [0, 6], 4, '#f1e4c8');
    for (let z = 0; z <= 3; z++)
      for (let x = 5; x <= 7; x++)
        for (let y = 9; y <= 10; y++) b.mark(x, y, z, DARK_WOOD);
    for (let y = 5; y <= 6; y++)
      for (let z = 3; z <= 4; z++) b.mark(10, y, z, GLOW);
    b.round(
      6,
      [6, 12],
      (z) => Math.sqrt(1 - ((z - 6) / 7) ** 2) * 6.7,
      (x, y, z) => {
        const spot = [
          [9, 11, 8],
          [12, 6, 8],
          [5, 9, 11],
          [9, 6, 11],
          [3, 11, 8],
          [11, 10, 7],
        ].some(([a, c, d]) => Math.hypot(x - a, y - c, z - d) < 1.7);
        return spot ? '#fff6ea' : z === 6 ? DARK_RED : '#dd4433';
      }
    );
  },
  burrowHouse: (b) => {
    b.round(6, [0, 7], mound, turf);
    // A round door in a wooden frame, and a lamplit window.
    for (let x = 1; x < SIZE; x++)
      for (let y = 8; y < SIZE; y++)
        for (let z = 0; z < 8; z++) {
          const d = Math.hypot(x - 6, z - 2.4);
          if (d < 3.6) b.mark(x, y, z, d < 2.6 ? '#3f8a86' : WOOD);
        }
    b.mark(7, 12, 2, GLOW);
    for (let y = 5; y <= 7; y++)
      for (let z = 3; z <= 4; z++)
        for (let x = 10; x < SIZE; x++) b.mark(x, y, z, GLOW);
    b.box([3, 3, 6], [4, 4, 10], courses(STONE, DARK_STONE));
  },
  // A hanging jar over a tray of flowers, for passing butterflies.
  crystalVault: (b) => {
    b.round(6, [0, 0], 5.4, checks(GRASS, DARK_GRASS));
    b.box([6, 6, 0], [6, 6, 2], DARK_WOOD);
    b.round(6, [2, 2], 4.6, WOOD);
    for (const [x, y, c] of [
      [3, 9, '#f07aa8'],
      [6, 10, '#ffffff'],
      [9, 8, '#b98af0'],
      [10, 5, '#f07aa8'],
      [8, 3, '#ffffff'],
    ] as const)
      b.put(x, y, 3, c);
    b.round(6, [3, 9], 2.7, (x, y, z) =>
      z > 8 ? '#fbe6b0' : x < 6 && y > 6 ? '#ffce5c' : AMBER
    );
    b.round(6, [10, 13], (z) => 4 - (z - 10) * 1.2, courses(RED, DARK_RED));
  },
  springWell: (b) => {
    b.round(6, [0, 3], 5, checks(STONE, DARK_STONE));
    b.round(6, [3, 3], 3.6, (x, y) => ((x + y) % 5 === 0 ? GLINT : WATER));
    b.box([2, 6, 3], [2, 6, 9], DARK_WOOD);
    b.box([10, 6, 3], [10, 6, 9], DARK_WOOD);
    b.box([6, 6, 6], [7, 7, 7], WOOD);
    b.gable([1, 2], [11, 10], 10, courses(RED, DARK_RED));
  },
  compostBin: (b) => {
    b.box([1, 1, 0], [11, 11, 5], courses(WOOD, DARK_WOOD));
    b.box([2, 2, 5], [10, 10, 5], '#5e3d26');
    b.round(
      6,
      [6, 8],
      (z) => 4.6 - (z - 6) * 1.5,
      (x, y, z) =>
        (x * 3 + y * 5 + z) % 7 === 0
          ? '#e8913a'
          : (x + y * 2) % 4 === 0
            ? GRASS
            : '#74502f'
    );
  },
  leafSilo: (b) => {
    b.round(6, [0, 0], 5, checks(STONE, DARK_STONE));
    b.round(6, [1, 11], 4.4, (_x, _y, z) => (z % 5 === 0 ? DARK_WOOD : WOOD));
    // A leaf painted on the front.
    for (const [x, z] of [
      [6, 9],
      [5, 8],
      [6, 8],
      [7, 8],
      [5, 7],
      [6, 7],
      [7, 7],
      [6, 6],
    ])
      for (let y = 9; y < 12; y++) b.mark(x, y, z, '#f2a53c');
    for (let z = 1; z <= 3; z++)
      for (let x = 5; x <= 7; x++)
        for (let y = 9; y < 12; y++) b.mark(x, y, z, HOLLOW);
    b.round(6, [12, 17], (z) => 5.6 - (z - 12) * 1.05, courses(RED, DARK_RED));
  },
  waterTrough: (b) => {
    for (const x of [1, 11])
      for (const y of [4, 8]) b.box([x, y, 0], [x, y, 1], DARK_WOOD);
    b.box([0, 3, 2], [12, 9, 5], courses(WOOD, DARK_WOOD, 3));
    b.box([1, 4, 5], [11, 8, 5], (x, y) =>
      (x * 2 + y) % 7 === 0 ? GLINT : WATER
    );
    b.box([1, 1, 0], [1, 1, 9], DARK_STONE);
    b.box([1, 1, 9], [1, 5, 9], STONE);
    b.put(1, 5, 8, GLINT);
  },
  rainBarrel: (b) => {
    b.round(
      6,
      [0, 9],
      (z) => 4.2 + Math.sin((z / 9) * Math.PI) * 0.8,
      (x, y, z) =>
        z === 2 || z === 7 ? DARK_STONE : (x - y) % 3 === 0 ? DARK_WOOD : WOOD
    );
    b.round(6, [9, 9], 3.3, (x, y) => ((x + y) % 5 === 0 ? GLINT : WATER));
    b.round(6, [10, 10], 1, '#7cc05a');
  },
  mushroomBasket: (b) => {
    b.round(6, [0, 4], (z) => 4.2 + z * 0.35, checks('#c9935a', '#96653a'));
    b.round(6, [5, 5], 5.6, DARK_WOOD);
    b.round(6, [5, 5], 4.6, '#f1e4c8');
    const cap = (x: number, y: number, colour: string, dot = colour) => {
      b.box([x - 1, y - 1, 6], [x + 1, y + 1, 6], colour);
      b.put(x, y, 7, dot);
    };
    cap(4, 8, '#dd4433', '#fff6ea');
    cap(8, 8, '#d9a05a');
    cap(8, 4, '#dd4433', '#fff6ea');
    cap(4, 4, '#b98a5a');
    for (let i = 0; i <= 10; i++)
      b.put(
        11 - i,
        1 + i,
        6 + Math.round(Math.sin((i / 10) * Math.PI) * 6),
        DARK_WOOD
      );
  },
  rootCellar: (b) => {
    b.round(6, [0, 6], (z) => mound(z * 1.25), turf);
    b.box([2, 8, 0], [10, 12, 5], checks(STONE, DARK_STONE));
    for (let z = 0; z <= 4; z++)
      for (let x = 4; x <= 8; x++)
        b.mark(
          x,
          12,
          z,
          x === 6 ? HOLLOW : (z + x) % 4 === 0 ? DARK_WOOD : WOOD
        );
    b.box([2, 8, 6], [10, 11, 6], turf);
  },
  materialShed: (b) => {
    b.box([1, 1, 0], [12, 10, 5], (x, y) =>
      (x + y) % 3 === 0 ? DARK_WOOD : WOOD
    );
    for (let z = 0; z <= 4; z++)
      for (let x = 4; x <= 9; x++) b.mark(x, 10, z, HOLLOW);
    // Goods stacked in the doorway.
    b.box([4, 11, 0], [5, 12, 1], '#cc6b3d');
    b.box([7, 11, 0], [9, 12, 0], AMBER);
    b.put(8, 11, 1, GLOW);
    b.gable([0, 0], [13, 11], 6, courses('#c98f55', '#9c6838'));
  },
  gemWorkshop: (b) => {
    b.box([1, 1, 0], [11, 10, 0], courses(STONE, DARK_STONE));
    b.box([1, 1, 1], [11, 10, 7], '#efe0c4');
    doorAndWindow(b, 2, 10, 11);
    for (const [x, z] of [
      [8, 2],
      [7, 3],
      [8, 3],
      [9, 3],
      [8, 4],
    ])
      b.mark(x, 10, z, AMBER);
    b.hip([0, 0], [12, 11], 8, courses('#8f74d2', '#6f56ae'));
    chimney(b, 3, 3, 15);
  },
  // A little glasshouse full of seedlings.
  pottingShed: (b) => {
    const pane = (x: number, y: number, z: number) =>
      x % 4 === 0 || y % 4 === 2 || z === 6
        ? '#f4f7f2'
        : z < 4 && (x * 3 + y * 5 + z * 2) % 4 === 0
          ? '#7cc05a'
          : '#a9dbe8';
    b.box([0, 2, 0], [12, 10, 0], '#cc6b3d');
    b.box([0, 2, 1], [12, 10, 5], pane);
    for (let z = 1; z <= 4; z++)
      for (let y = 5; y <= 7; y++) b.mark(12, y, z, '#4f9a74');
    b.gable([0, 2], [12, 10], 6, (x, _y, z) =>
      x % 4 === 0 || z === 10 ? '#f4f7f2' : '#bfe6ee'
    );
    b.box([2, 12, 0], [3, 13, 1], '#cc6b3d');
    b.put(2, 12, 2, '#7cc05a');
  },
  potteryKiln: (b) => {
    b.round(6, [0, 0], 6, checks(STONE, DARK_STONE));
    b.round(
      6,
      [1, 9],
      (z) => Math.sqrt(Math.max(0, 1 - ((z - 1) / 9.5) ** 2)) * 5.4,
      checks('#c8683f', '#9c4728')
    );
    b.round(6, [9, 12], 1.6, '#9c4728');
    for (let x = 3; x <= 9; x++)
      for (let z = 1; z <= 5; z++)
        for (let y = 8; y < SIZE; y++) {
          const d = Math.hypot(x - 6, z - 1.5);
          if (d < 2.9)
            b.mark(x, y, z, d < 1.2 ? '#ffe27a' : d < 2.1 ? '#ff8a1f' : HOLLOW);
        }
  },
};

const NAMES: Record<BuildingId, string> = {
  leafTent: 'Leaf Tent',
  gnomeHut: 'Gnome Hut',
  toadstoolCottage: 'Toadstool Cottage',
  burrowHouse: 'Burrow House',
  crystalVault: 'Nectar Feeder',
  springWell: 'Spring Well',
  compostBin: 'Compost Bin',
  leafSilo: 'Leaf-Litter Silo',
  waterTrough: 'Water Trough',
  rainBarrel: 'Rain Barrel',
  mushroomBasket: 'Mushroom Basket',
  rootCellar: 'Root Cellar',
  materialShed: 'Material Shed',
  gemWorkshop: 'Amber Workshop',
  pottingShed: 'Potting Shed',
  potteryKiln: 'Pottery Kiln',
};

export const BUILDING_SPRITES = Object.fromEntries(
  (Object.keys(MODELS) as BuildingId[]).map((id) => [
    id,
    view(NAMES[id], build(MODELS[id])),
  ])
) as Record<BuildingId, PlantSpriteDef>;

/** Trees around the village, cleared as it grows. */
export const TREES = (['#5fa64a', '#4a9468', '#86a83e'] as const).map(
  (green, i) =>
    view(
      'Tree',
      build((b) => {
        b.box([6, 6, 0], [7, 7, 4], DARK_WOOD);
        b.round(
          6.5,
          [4, 13 + (i % 2)],
          (z) =>
            i === 1 ? 4.6 - (z - 4) * 0.45 : 4.4 - Math.abs(z - 8) * 0.55,
          (x, y, z) =>
            (x * 5 + y * 3 + z * 2) % 7 === 0
              ? tone(green, 1.25)
              : (x + y * 2 + z) % 4 === 0
                ? tone(green, 0.85)
                : green
        );
      })
    )
);

// ------------------------------------------------- how big the village is

const PURPLE = '#8a63c9';
const DARK_PURPLE = '#6d4aa8';
const BLUE = '#4f86c6';
const DARK_BLUE = '#3c69a3';
const PATH = '#d9bd84';
const MARBLE = '#efe9e2';
const DARK_MARBLE = '#d3cbd2';
const GOLD = '#ffc83d';

const ROOFS = {
  red: courses(RED, DARK_RED),
  blue: courses(BLUE, DARK_BLUE),
  purple: courses(PURPLE, DARK_PURPLE),
};

/** A clearing for a tiny model of the whole place, 18 cubes across. */
const clearing = (b: Builder, path = true) =>
  b.round(8.5, [0, 0], 8.9, (x, y, z) =>
    path && (Math.abs(x - 9) < 1.5 || Math.abs(y - 10) < 1.5)
      ? PATH
      : turf(x, y, z)
  );

const house = (
  b: Builder,
  [x, y]: number[],
  wide: number,
  walls: number,
  roof: Paint
) => {
  const [x1, y1] = [x + wide - 1, y + wide - 1];
  b.box([x, y, 1], [x1, y1, walls], PLASTER);
  b.mark(x + 1, y1, 1, DARK_WOOD);
  b.mark(x + 1, y1, 2, DARK_WOOD);
  for (let z = 2; z <= walls; z += 2) b.mark(x1, y + 1, z, GLOW);
  b.hip([x, y], [x1, y1], walls + 1, roof);
};

const sapling = (b: Builder, x: number, y: number) => {
  b.put(x, y, 1, DARK_WOOD);
  b.box([x - 1, y - 1, 2], [x + 1, y + 1, 3], checks(DARK_GRASS, GRASS));
  b.box([x, y, 4], [x, y, 5], LEAF);
};

/** A stone tower with a pointed roof. */
const tower = (
  b: Builder,
  [x, y]: number[],
  wide: number,
  top: number,
  roof: Paint,
  walls: Paint = courses(STONE, DARK_STONE)
) => {
  const [x1, y1] = [x + wide - 1, y + wide - 1];
  b.box([x, y, 1], [x1, y1, top], walls);
  b.mark(x1, y + 1, top - 1, GLOW);
  b.mark(x + 1, y1, top - 1, GLOW);
  // Each course twice, for a steep spire.
  for (let i = 0; x + i <= x1 - i; i++)
    b.box(
      [x + i, y + i, top + 1 + i * 2],
      [x1 - i, y1 - i, top + 2 + i * 2],
      roof
    );
};

const SETTLEMENTS: Record<string, (b: Builder) => void> = {
  'Empty Glade': (b) => {
    clearing(b, false);
    sapling(b, 4, 5);
    sapling(b, 9, 3);
    b.box([9, 10, 1], [10, 11, 2], DARK_WOOD);
    b.box([9, 10, 3], [10, 11, 3], WOOD);
    for (const [x, y, c] of [
      [5, 12, '#f07aa8'],
      [13, 8, '#ffffff'],
      [12, 13, GLOW],
      [7, 9, '#ffffff'],
    ] as const)
      b.put(x, y, 1, c);
  },
  'Gnome Camp': (b) => {
    clearing(b, false);
    sapling(b, 3, 9);
    // One tent, open at the front, and a campfire.
    b.gable([4, 2], [11, 8], 1, (x) => (x % 3 === 0 ? DARK_RED : RED));
    for (let z = 1; z <= 3; z++)
      for (let y = 4 + (z >> 1); y <= 6 - (z >> 1); y++)
        b.mark(11, y, z, HOLLOW);
    b.box([8, 12, 1], [10, 12, 1], DARK_WOOD);
    b.box([9, 11, 1], [9, 13, 1], DARK_WOOD);
    b.box([9, 12, 2], [9, 12, 3], AMBER);
    b.put(9, 12, 4, GLOW);
  },
  Hamlet: (b) => {
    clearing(b);
    house(b, [3, 3], 5, 3, ROOFS.red);
    house(b, [11, 5], 4, 3, ROOFS.red);
    sapling(b, 5, 13);
  },
  Village: (b) => {
    clearing(b);
    house(b, [2, 4], 4, 3, ROOFS.red);
    house(b, [6, 1], 5, 4, ROOFS.blue);
    house(b, [12, 4], 4, 3, ROOFS.red);
    house(b, [3, 12], 4, 3, ROOFS.red);
    // The well on the green.
    b.box([11, 11, 1], [13, 13, 2], checks(STONE, DARK_STONE));
    b.put(12, 12, 2, WATER);
  },
  Town: (b) => {
    clearing(b);
    house(b, [1, 5], 4, 4, ROOFS.red);
    house(b, [5, 1], 4, 5, ROOFS.blue);
    tower(b, [7, 6], 4, 11, ROOFS.purple);
    house(b, [12, 3], 4, 4, ROOFS.red);
    house(b, [3, 11], 4, 3, ROOFS.blue);
    house(b, [12, 9], 4, 3, ROOFS.red);
    house(b, [8, 13], 4, 2, ROOFS.red);
  },
  'Gnome City': (b) => {
    clearing(b, false);
    // The keep in the middle, homes around it, and a wall in front.
    tower(b, [1, 7], 3, 10, ROOFS.blue);
    tower(b, [7, 1], 3, 10, ROOFS.blue);
    tower(b, [5, 5], 6, 13, ROOFS.purple);
    b.box([8, 8, 20], [8, 8, 22], DARK_WOOD);
    b.box([9, 8, 21], [11, 8, 22], GLOW);
    house(b, [11, 3], 4, 5, ROOFS.red);
    house(b, [3, 11], 4, 5, ROOFS.red);
    house(b, [11, 8], 3, 4, ROOFS.red);
    house(b, [8, 11], 3, 4, ROOFS.red);
    b.box([5, 15, 1], [14, 15, 3], courses(STONE, DARK_STONE));
    b.box([15, 5, 1], [15, 14, 3], courses(STONE, DARK_STONE));
    for (let i = 5; i < 15; i += 2) {
      b.put(i, 15, 4, STONE);
      b.put(15, i, 4, STONE);
    }
    b.box([9, 15, 1], [10, 15, 2], HOLLOW);
    tower(b, [13, 13], 3, 6, ROOFS.blue);
  },
  // A pale castle, with a tower at each corner and banners flying.
  'Gnome Kingdom': (b) => {
    clearing(b);
    const wall = courses(MARBLE, DARK_MARBLE);
    b.box([3, 3, 1], [14, 14, 5], wall);
    b.box([5, 5, 5], [12, 12, 5], PATH);
    tower(b, [6, 6], 5, 14, ROOFS.purple, wall);
    tower(b, [1, 12], 4, 9, ROOFS.purple, wall);
    tower(b, [12, 1], 4, 9, ROOFS.purple, wall);
    tower(b, [12, 12], 4, 7, ROOFS.purple, wall);
    b.box([8, 8, 21], [8, 8, 23], DARK_WOOD);
    b.box([9, 8, 22], [11, 8, 23], RED);
    for (let i = 6; i <= 11; i += 2) {
      b.put(i, 14, 6, MARBLE);
      b.put(14, i, 6, MARBLE);
    }
    // The gate, and a banner on the other wall.
    b.box([7, 14, 1], [9, 14, 3], DARK_WOOD);
    b.box([14, 8, 2], [14, 9, 5], RED);
  },
  // A palace grown from one enormous toadstool, between golden domes.
  'Gnome Empire': (b) => {
    b.round(8.5, [0, 0], 8.9, checks(MARBLE, DARK_MARBLE));
    b.round(
      8,
      [1, 12],
      (z) => (z < 3 ? 4.6 : 3.6),
      courses(PLASTER, '#e6d2ab')
    );
    // The great purple door, and lamps up the stem.
    for (let x = 7; x <= 9; x++)
      for (let z = 1; z <= 5; z++)
        for (let y = 10; y <= 13; y++) b.mark(x, y, z, PURPLE);
    for (let z = 3; z <= 9; z += 3)
      for (let x = 10; x <= 13; x++) b.mark(x, 8, z, GLOW);
    b.round(
      8,
      [12, 18],
      (z) => Math.sqrt(1 - ((z - 12) / 8) ** 2) * 7,
      (x, y, z) => {
        const spot = [
          [9, 14, 14],
          [14, 9, 14],
          [9, 9, 18],
          [12, 13, 15],
          [4, 13, 15],
          [13, 4, 15],
        ].some(([a, c, d]) => Math.hypot(x - a, y - c, z - d) < 1.5);
        return spot ? GOLD : z === 12 ? DARK_RED : '#dd4433';
      }
    );
    b.box([8, 8, 19], [8, 8, 22], GOLD);
    for (const [x, y] of [
      [1, 12],
      [12, 1],
    ]) {
      b.box([x, y, 1], [x + 3, y + 3, 6], courses(MARBLE, DARK_MARBLE));
      b.mark(x + 1, y + 3, 4, GLOW);
      b.mark(x + 3, y + 1, 4, GLOW);
      b.box([x, y, 7], [x + 3, y + 3, 8], GOLD);
      b.box([x + 1, y + 1, 9], [x + 2, y + 2, 10], GOLD);
      b.put(x + 1, y + 1, 11, AMBER);
      b.put(x + 1, y + 1, 12, AMBER);
    }
  },
};

/** A sprite for each settlement title, from an empty glade to an empire. */
export const SETTLEMENT_SPRITES = Object.fromEntries(
  Object.entries(SETTLEMENTS).map(([title, make]) => [
    title,
    view(title, build(make)),
  ])
) as Record<string, PlantSpriteDef>;
