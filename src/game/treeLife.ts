// Who else lives in the chrysalis tree: native birds of the eastern US that
// drop in for a rest, and a gray squirrel in the hollow. They only keep the
// garden company, and never touch the caterpillars. Everything here follows
// from the time, so nothing is saved.

import { TreeShape, perches, trunkX } from './chrysalisTree';
import { pixelArt } from './pixelArt';
import type { PlantSpriteDef } from './plantSprites';
import { Rng } from './rng';

export const BIRD_IDS = [
  'robin',
  'cardinal',
  'bluebird',
  'blueJay',
  'goldfinch',
  'chickadee',
  'woodpecker',
  'owl',
] as const;
export type BirdId = (typeof BIRD_IDS)[number];

interface Bird {
  name: string;
  /** Facing right, except the woodpecker, which faces the trunk. */
  perched: PlantSpriteDef;
  /** Wings up, then down. */
  flying: [PlantSpriteDef, PlantSpriteDef];
}

const LEG = { l: '#6b5548', k: '#23232b', e: '#ffffff' };

/** The build that robins, bluebirds and finches share: cap, face, back,
 *  wing, breast and belly. */
const SMALL_BIRD = `
  .......ccc....
  ......ccccc...
  ......cfkfnn..
  ......cfffn...
  ....bbbboooo..
  ...bbwwbooooo.
  ..bwwwwwoooo..
  .tvwwwwvooou..
  ttvvvvvuuuu...
  tt...luul.....
  t....l..l.....`;

const WINGS_UP = `
  ....vv........
  ....vwv.......
  .....wwv......
  .....wwwv.ccc.
  tt...bwwbcfkfn
  .ttbbbbbbbfff.
  ...bbuuoooo...
  .....uuoo.....`;
const WINGS_DOWN = `
  ..........ccc.
  tt...bbbbcfkfn
  .ttbbwwwbbfff.
  ...bwwwwooo...
  ....wwwuoo....
  ...vwwv.......
  ...vvv........
  ...v..........`;

type Feathers = Record<
  'c' | 'f' | 'b' | 'w' | 'v' | 'o' | 'u' | 't' | 'n',
  string
>;
const flight = (name: string, f: Feathers): Bird['flying'] => [
  pixelArt(name, { ...LEG, ...f }, WINGS_UP),
  pixelArt(name, { ...LEG, ...f }, WINGS_DOWN),
];

const ROBIN: Feathers = {
  c: '#3f3c40',
  f: '#4c484b',
  b: '#7a706a',
  w: '#8c8178',
  v: '#5c544f',
  o: '#d9682f',
  u: '#f0dfcc',
  t: '#4f4945',
  n: '#f0b83c',
};
const BLUEBIRD: Feathers = {
  c: '#3f7fd6',
  f: '#5b97e4',
  b: '#3a74cc',
  w: '#5e9dea',
  v: '#2b559e',
  o: '#d98149',
  u: '#f6ece2',
  t: '#2f61b2',
  n: '#4a4650',
};
const GOLDFINCH: Feathers = {
  c: '#33303a',
  f: '#f6d33c',
  b: '#f0c52c',
  w: '#4b4650',
  v: '#f3eee0',
  o: '#fbdf55',
  u: '#fdf3c4',
  t: '#3a3640',
  n: '#ee9a4a',
};
const CARDINAL: Feathers = {
  c: '#d8303a',
  f: '#4a2830',
  b: '#c02834',
  w: '#d63a40',
  v: '#96202e',
  o: '#e8484a',
  u: '#f0706a',
  t: '#a82432',
  n: '#f59a4a',
};
const JAY: Feathers = {
  c: '#5588d8',
  f: '#eef2f8',
  b: '#4a7bd0',
  w: '#76a8ec',
  v: '#2f3f6a',
  o: '#e6e8ee',
  u: '#d2d6e0',
  t: '#3d68b8',
  n: '#3a3a46',
};
const CHICKADEE: Feathers = {
  c: '#2e2c34',
  f: '#f6f4ee',
  b: '#97a0a8',
  w: '#aeb6bc',
  v: '#6d757e',
  o: '#f4efe4',
  u: '#ecd0a8',
  t: '#6a727a',
  n: '#3a3a42',
};
const DOWNY: Feathers = {
  c: '#d83a3a',
  f: '#f4f2ec',
  b: '#35333c',
  w: '#55525c',
  v: '#f0eee6',
  o: '#f4f2ec',
  u: '#e6e2d6',
  t: '#2c2a32',
  n: '#5a5660',
};
const BARRED: Feathers = {
  c: '#8a6e58',
  f: '#eadfcb',
  b: '#84684f',
  w: '#a68a6c',
  v: '#5f4a3a',
  o: '#eadfcb',
  u: '#cdb99c',
  t: '#6d5544',
  n: '#f0c050',
};

const small = (name: string, f: Feathers): Bird => ({
  name,
  perched: pixelArt(name, { ...LEG, ...f }, SMALL_BIRD),
  flying: flight(name, f),
});

export const BIRDS: Record<BirdId, Bird> = {
  robin: small('American Robin', ROBIN),
  bluebird: small('Eastern Bluebird', BLUEBIRD),
  goldfinch: small('American Goldfinch', GOLDFINCH),
  cardinal: {
    name: 'Northern Cardinal',
    perched: pixelArt(
      'Northern Cardinal',
      { ...LEG, ...CARDINAL },
      `
      ......c.......
      ......cc......
      .....cccc.....
      .....ccckfnn..
      .....ccfffnn..
      ....bbccfoo...
      ...bbwboooooo.
      ..bwwwwbooooo.
      .tvwwwwvoooo..
      ttvvvvvooou...
      tt...luul.....
      tt...l..l.....`
    ),
    flying: flight('Northern Cardinal', CARDINAL),
  },
  blueJay: {
    name: 'Blue Jay',
    perched: pixelArt(
      'Blue Jay',
      { ...LEG, ...JAY },
      `
      .....c.........
      .....ccc.......
      .....cccccc....
      ......cffkfnn..
      ......vffffn...
      .....bbvvvvo...
      ....bwwbooooo..
      ...bwvwvwoooo..
      ..tbwfwfvwuuu..
      .tvtbvwvwuuu...
      tvt...luul.....
      vt....l..l.....`
    ),
    flying: flight('Blue Jay', JAY),
  },
  chickadee: {
    name: 'Carolina Chickadee',
    perched: pixelArt(
      'Carolina Chickadee',
      { ...LEG, ...CHICKADEE },
      `
      ......cccc...
      .....ccccccc.
      .....fffckcnn
      ....bfffffc..
      ....bbccccc..
      ...bwwbooooo.
      ..bwvwwboooo.
      .tvwvwwuuuu..
      ttvvvvuuuu...
      t....l.l.....`
    ),
    flying: flight('Carolina Chickadee', CHICKADEE),
  },
  woodpecker: {
    name: 'Downy Woodpecker',
    perched: pixelArt(
      'Downy Woodpecker',
      { ...LEG, ...DOWNY },
      `
      .....bcc...
      ....bbbcb..
      ...fffffb..
      nnnbkbbbb..
      ...ffffbb..
      ....foobvb.
      ..l.ooobbvb
      ...oooobvbb
      ..l.ooobbvb
      ....oooobbb
      .....oobvb.
      ......obb..
      .....tbt...
      ....tt.....`
    ),
    flying: flight('Downy Woodpecker', DOWNY),
  },
  owl: {
    name: 'Barred Owl',
    perched: pixelArt(
      'Barred Owl',
      { ...LEG, ...BARRED },
      `
      ...bbbbbb...
      ..bwbbbbwb..
      .bbffbbffbb.
      .bffffffffb.
      .bfkkffkkfb.
      .bfkknnkkfb.
      .bbffnnffbb.
      ..bvffffvb..
      .bbfvffvfbb.
      .bwbfvfvbwb.
      .bbfvffvfbb.
      .bwbfvfvbwb.
      ..bbfvfvbb..
      ...bb..bb...
      ...nn..nn...`
    ),
    flying: flight('Barred Owl', BARRED),
  },
};

const FUR = {
  g: '#a08872',
  h: '#c2a78e',
  d: '#775f50',
  r: '#b98a62',
  w: '#f3efe8',
  k: '#26222a',
  a: '#b97a3a',
  c: '#7a5233',
};

export const SQUIRREL = {
  name: 'Eastern Gray Squirrel',
  /** Head and shoulders, with an acorn. */
  peeking: pixelArt(
    'Eastern Gray Squirrel',
    FUR,
    `
    ..g..h...
    .gr.hr...
    .ghhhh...
    ghhhkhh..
    ghhrhhhk.
    gghwwww..
    dghwwcc..
    dghwhaah.
    dgghhaa..
    dggwwww..
    dggwwww..`
  ),
  running: pixelArt(
    'Eastern Gray Squirrel',
    FUR,
    `
    ..hhh..........
    .hggghh....g...
    hgd.dggh..hhhh.
    gd...dgg.hhhkhh
    .....dghhhhrhhk
    ......ghhhhhww.
    ......gghhhww..
    .....dgg..gg...
    ....dd.....gg..`
  ),
};

const smooth = (u: number) => u * u * (3 - 2 * u);
const between = (rng: Rng, low: number, high: number) =>
  low + rng.next() * (high - low);

/** Its own dice for each stretch of time, so visits don't depend on ticks. */
const dice = (seed: number, salt: number, stretch: number) => {
  const rng = new Rng((seed ^ (stretch * 104729 + salt * 7919)) >>> 0);
  rng.next();
  return rng;
};

/** Seconds from the start of one bird's visit to the next, and how long it
 *  takes to fly in or out. */
const BIRD_EVERY = 40;
const FLIGHT_SEC = 1.8;
const DAY_BIRDS = BIRD_IDS.filter((id) => id !== 'owl');
const PERCHERS = DAY_BIRDS.filter((id) => id !== 'woodpecker');

export interface BirdVisit {
  id: BirdId;
  /** Where its feet are. */
  x: number;
  y: number;
  face: 1 | -1;
  flying: boolean;
  /** Pecking at the trunk, for a woodpecker. */
  pecking: boolean;
}

/** The birds in or around the tree at `t` seconds: usually one, sometimes
 *  two, and by night only an owl. */
export const birdsAt = (
  tree: TreeShape,
  t: number,
  seed: number,
  night: boolean
): BirdVisit[] => {
  const places = perches(tree);
  return (night ? [0] : [0, 1]).flatMap((lane): BirdVisit[] => {
    const time = t + lane * 23;
    const stretch = Math.floor(time / BIRD_EVERY);
    const age = time - stretch * BIRD_EVERY;
    const rng = dice(seed, night ? 5 : lane, stretch);
    if (rng.next() > (lane ? 0.3 : 0.8)) return [];
    // Only the first can be a woodpecker, as there's one place on the trunk.
    const kinds = lane ? PERCHERS : DAY_BIRDS;
    const pick = kinds[Math.floor(rng.next() * kinds.length)];
    const id = night ? 'owl' : pick;
    const stay = between(rng, 18, 34);
    if (age > stay) return [];
    // The second bird keeps to the far end, out of the first one's way.
    const at = lane
      ? places.length - 1
      : Math.floor(rng.next() * (places.length - 1));
    const onTrunk = id === 'woodpecker';
    const y = onTrunk ? Math.round((46 + tree.hollow.y) / 2) + 9 : places[at].y;
    const x = onTrunk ? trunkX(tree, y) + tree.half + 1 : places[at].x;
    const face = onTrunk || rng.next() < 0.5 ? -1 : 1;
    const away =
      age < FLIGHT_SEC
        ? 1 - age / FLIGHT_SEC
        : Math.max(0, 1 - (stay - age) / FLIGHT_SEC);
    if (away > 0) {
      // In and out through the open sky under the bough, on the wing.
      const leaving = age > FLIGHT_SEC;
      const far = smooth(away);
      const way = leaving ? 1 : -1;
      return [
        {
          id,
          x: x + 90 * far,
          y: y + Math.sin(far * Math.PI) * 22 + 12 * far,
          face: way as 1 | -1,
          flying: true,
          pecking: false,
        },
      ];
    }
    // A hop now and then, and a look the other way.
    const beat = Math.floor(age / 2.3);
    const turned = !onTrunk && id !== 'owl' && (beat * 7 + stretch) % 4 === 0;
    const hop =
      !onTrunk && id !== 'owl' && (beat + stretch) % 3 === 0
        ? Math.max(0, Math.sin((age % 2.3) * 9)) * (age % 2.3 < 0.7 ? 2 : 0)
        : 0;
    return [
      {
        id,
        x,
        y: y - hop,
        face: (turned ? -face : face) as 1 | -1,
        flying: false,
        pecking: onTrunk && age % 3 < 0.9 && Math.sin(age * 55) > 0,
      },
    ];
  });
};

const SQUIRREL_EVERY = 50;
/** Seconds to pop up or duck down again. */
const POP_SEC = 0.35;

export type SquirrelVisit =
  /** `out` is how much of it shows, from 0 to 1. */
  | { kind: 'peeking'; out: number; face: 1 | -1 }
  /** Off up the trunk, `up` pixels above the hollow. */
  | { kind: 'running'; up: number };

/** What the squirrel is up to at `t` seconds, if it's about. */
export const squirrelAt = (
  t: number,
  seed: number,
  night: boolean
): SquirrelVisit | null => {
  if (night) return null;
  const stretch = Math.floor(t / SQUIRREL_EVERY);
  const rng = dice(seed, 3, stretch);
  if (rng.next() > 0.75) return null;
  const age = t - stretch * SQUIRREL_EVERY - between(rng, 2, 30);
  const stay = between(rng, 5, 9);
  const runs = rng.next() < 0.35;
  if (age < 0) return null;
  if (age < stay) {
    const out = Math.min(1, age / POP_SEC, runs ? 1 : (stay - age) / POP_SEC);
    return { kind: 'peeking', out, face: Math.floor(age / 1.9) % 2 ? -1 : 1 };
  }
  if (!runs || age > stay + 5) return null;
  // In dashes, with a stop between each.
  const run = (age - stay) * 1.4;
  const dash = Math.floor(run) + smooth(Math.min(1, (run % 1) * 1.8));
  return { kind: 'running', up: dash * 24 };
};
