// Original pixel-art caterpillars for the plots, one look per species,
// based on each butterfly's real caterpillar.
//
// Each species is described by its markings (colours, stripes, bands,
// spots, spines, eyespots) and drawn from that at two sizes: a late instar
// and a smaller middle instar. Early instars are tiny and mostly alike, so
// they share a few shapes. Same palette format as plantSprites.ts: `.` is
// transparent, other characters are palette keys. Heads face right; the
// bottom row is legs.

import type { PlotId } from './config';
import type { PlantSpriteDef } from './plantSprites';

interface CaterpillarLook {
  /** Body colour. */
  body: string;
  /** Head colour; slugs have none showing. */
  head?: string;
  /** Legs, usually a darker body colour. */
  legs: string;
  /** Short and rounded, head tucked in (hairstreaks and blues). */
  slug?: boolean;
  /** A line along the back (top body row). */
  backLine?: string;
  /** A line along the side (bottom body row). */
  sideLine?: string;
  /** Spots along the back, every `every` columns. */
  backSpots?: { color: string; every: number };
  /** Spots along the side. */
  sideSpots?: { color: string; every: number };
  /** Speckles on the middle rows. */
  speckles?: { color: string; every: number };
  /** Bands across the body; `spot` marks each band's middle. */
  bands?: { colors: string[]; every: number; spot?: string };
  /** Spines or fleshy tubercles along the top. */
  spines?: string;
  /** Black feelers at both ends (the Monarch). */
  feelers?: string;
  /** False eyes behind the head: 'small' or 'big'. */
  eyes?: { size: 'small' | 'big'; ring: string };
  /** A pale saddle mid-body, as in the bird-dropping swallowtails. */
  saddle?: string;
}

/** How each early instar looks: a dark speck, a bird dropping, a tiny slug. */
type EarlyLook = 'speck' | 'dropping' | 'slug';

const BLACK = '#1e1e1e';

export const CATERPILLARS: Record<
  PlotId,
  { name: string; look: CaterpillarLook; early: EarlyLook }
> = {
  cabbage: {
    name: 'Common Buckeye caterpillar: black and spiny, cream spots, orange head',
    early: 'speck',
    look: {
      body: '#2c2a36',
      head: '#e0813a',
      legs: '#c96f30',
      sideLine: '#e39a55',
      speckles: { color: '#f0e6cc', every: 3 },
      spines: '#4d5a86',
    },
  },
  clover: {
    name: 'Clouded Sulphur caterpillar: green with a white side stripe',
    early: 'speck',
    look: {
      body: '#7fbf3f',
      head: '#6fae35',
      legs: '#4f8a2a',
      sideLine: '#f4f4ec',
      sideSpots: { color: '#d9534f', every: 4 },
    },
  },
  thistle: {
    name: 'Painted Lady caterpillar: dark and spiny, a yellow side stripe',
    early: 'speck',
    look: {
      body: '#3b3530',
      head: '#241f1c',
      legs: '#1c1815',
      sideLine: '#e8d27a',
      spines: '#c9b99a',
    },
  },
  nettle: {
    name: 'Red Admiral caterpillar: dark and spiny, pale side spots',
    early: 'speck',
    look: {
      body: '#4a4038',
      head: '#2b2421',
      legs: '#241e1a',
      sideSpots: { color: '#e6dcc0', every: 2 },
      spines: '#8c7b6b',
    },
  },
  fennel: {
    name: 'Black Swallowtail caterpillar: green, black bands spotted yellow',
    early: 'dropping',
    look: {
      body: '#8cc63f',
      head: '#8cc63f',
      legs: '#5b8a2a',
      bands: { colors: [BLACK], every: 3, spot: '#f5c518' },
    },
  },
  blackCherry: {
    name: 'Eastern Tiger Swallowtail caterpillar: green, small false eyes',
    early: 'dropping',
    look: {
      body: '#6fae3a',
      head: '#6fae3a',
      legs: '#4b7f26',
      eyes: { size: 'small', ring: '#f2d14b' },
    },
  },
  willow: {
    name: 'Mourning Cloak caterpillar: black and spiny, red back spots',
    early: 'speck',
    look: {
      body: '#1f1f1f',
      head: '#141414',
      legs: '#141414',
      backSpots: { color: '#d84a2a', every: 2 },
      speckles: { color: '#e8e8e8', every: 3 },
      spines: '#5a5a5a',
    },
  },
  violet: {
    name: 'Great Spangled Fritillary caterpillar: black, orange-based spines',
    early: 'speck',
    look: {
      body: '#232323',
      head: '#3a2a1a',
      legs: '#151515',
      spines: '#e07b2a',
    },
  },
  milkweed: {
    name: 'Monarch caterpillar: yellow, black and white bands, black feelers',
    early: 'speck',
    look: {
      body: '#f5c518',
      head: BLACK,
      legs: BLACK,
      bands: { colors: [BLACK, '#f4f4f4', BLACK], every: 4 },
      feelers: BLACK,
    },
  },
  spicebush: {
    name: 'Spicebush Swallowtail caterpillar: green with big snake eyes',
    early: 'dropping',
    look: {
      body: '#5ea83a',
      head: '#5ea83a',
      legs: '#3f7a24',
      sideLine: '#f0e6b0',
      eyes: { size: 'big', ring: '#f2d14b' },
    },
  },
  pipevine: {
    name: 'Pipevine Swallowtail caterpillar: dark red-black, orange tubercles',
    early: 'speck',
    look: {
      body: '#3a1d22',
      head: '#241215',
      legs: '#241215',
      sideSpots: { color: '#e8642c', every: 3 },
      spines: '#e8642c',
    },
  },
  pricklyAsh: {
    name: 'Giant Swallowtail caterpillar: brown and cream, like a bird dropping',
    early: 'dropping',
    look: {
      body: '#5a3e2b',
      head: '#4a3322',
      legs: '#3a2819',
      saddle: '#ece3cf',
      speckles: { color: '#8a6a50', every: 4 },
    },
  },
  turtlehead: {
    name: 'Baltimore Checkerspot caterpillar: orange, black bands and spines',
    early: 'speck',
    look: {
      body: '#e8832a',
      head: BLACK,
      legs: BLACK,
      bands: { colors: [BLACK], every: 3 },
      spines: BLACK,
    },
  },
  whiteCedar: {
    name: "Hessel's Hairstreak caterpillar: a green slug with white chevrons",
    early: 'slug',
    look: {
      body: '#4f8f3a',
      legs: '#356326',
      slug: true,
      speckles: { color: '#e8f0d0', every: 3 },
    },
  },
  coontie: {
    name: 'Atala caterpillar: bright red, two rows of yellow spots',
    early: 'speck',
    look: {
      body: '#c62828',
      head: '#8e1b1b',
      legs: '#7a1616',
      backSpots: { color: '#f5c518', every: 2 },
      sideSpots: { color: '#f5c518', every: 2 },
    },
  },
  plantain: {
    name: 'Bay Checkerspot caterpillar: black and spiny, orange spots',
    early: 'speck',
    look: {
      body: BLACK,
      head: '#e07b2a',
      legs: '#111111',
      backSpots: { color: '#e07b2a', every: 3 },
      spines: '#4a4a4a',
    },
  },
  prairieViolet: {
    name: 'Regal Fritillary caterpillar: velvety black, orange and cream mottling',
    early: 'speck',
    look: {
      body: BLACK,
      head: '#5a3a1a',
      legs: '#111111',
      backSpots: { color: '#e0892a', every: 2 },
      sideSpots: { color: '#efe3c0', every: 3 },
      spines: '#c0c0c0',
    },
  },
  lupine: {
    name: 'Karner Blue caterpillar: a small green slug, a pale back stripe',
    early: 'slug',
    look: { body: '#7cc04a', legs: '#5a9234', slug: true, backLine: '#dff0c0' },
  },
  torchwood: {
    name: "Schaus' Swallowtail caterpillar: brown with a pale saddle and tail",
    early: 'dropping',
    look: {
      body: '#4b3527',
      head: '#3a281d',
      legs: '#2e2017',
      saddle: '#e3d9c2',
      backSpots: { color: '#b89f80', every: 3 },
    },
  },
  nickerbean: {
    name: 'Miami Blue caterpillar: a small green slug, darker chevrons',
    early: 'slug',
    look: {
      body: '#6aa84f',
      legs: '#4a7f36',
      slug: true,
      backSpots: { color: '#3f7a2e', every: 2 },
    },
  },
};

/** Palette keys the generator uses. */
const KEY = {
  body: 'b',
  head: 'h',
  legs: 'l',
  backLine: 'u',
  sideLine: 'v',
  backSpots: 'o',
  sideSpots: 'q',
  speckles: 'x',
  spines: 'p',
  feelers: 'f',
  ring: 'e',
  pupil: 'k',
  saddle: 's',
} as const;

/** The colour halfway between two, so legs sit with the body they're on. */
const between = (a: string, b: string): string =>
  `#${[1, 3, 5]
    .map((i) =>
      Math.round(
        (parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2
      )
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;

/**
 * Draws a look at a size. `length` is the whole sprite's width; body rows
 * sit between a top row (spines, feelers) and a bottom row of legs.
 */
const draw = (
  look: CaterpillarLook,
  length: number,
  bodyRows: number
): { rows: string[]; palette: Record<string, string> } => {
  const palette: Record<string, string> = {
    [KEY.body]: look.body,
    [KEY.legs]: between(look.legs, look.body),
    [KEY.pupil]: BLACK,
  };
  const bandKeys = (look.bands?.colors ?? []).map((c, i) => {
    const k = String(i);
    palette[k] = c;
    return k;
  });
  if (look.bands?.spot) palette.y = look.bands.spot;
  for (const [field, key] of [
    ['head', KEY.head],
    ['backLine', KEY.backLine],
    ['sideLine', KEY.sideLine],
    ['spines', KEY.spines],
    ['feelers', KEY.feelers],
    ['saddle', KEY.saddle],
  ] as const) {
    const color = look[field];
    if (color) palette[key] = color;
  }
  if (look.backSpots) palette[KEY.backSpots] = look.backSpots.color;
  if (look.sideSpots) palette[KEY.sideSpots] = look.sideSpots.color;
  if (look.speckles) palette[KEY.speckles] = look.speckles.color;
  if (look.eyes) palette[KEY.ring] = look.eyes.ring;

  const height = bodyRows + 2;
  const top = 1;
  const bottom = bodyRows;
  // Slugs are shorter, rounded at both ends, with no head showing.
  const headCols = look.slug ? 0 : 2;
  const end = look.slug ? length - 2 : length - 1; // last body column
  const bodyEnd = end - headCols; // last column before the head
  const grid = Array.from({ length: height }, () =>
    Array.from({ length }, () => '.')
  );

  for (let y = top; y <= bottom; y++) {
    const back = y === top;
    const side = y === bottom;
    // Round the corners: the top row is a column shorter at both ends (so
    // the head is rounded), and a slug's bottom row is too.
    const from = back || side ? 1 : 0;
    const to = back || (look.slug && side) ? end - 1 : end;
    for (let x = from; x <= to; x++) {
      let key: string = KEY.body;
      if (x > bodyEnd) {
        key = KEY.head;
      } else {
        if (look.backLine && back) key = KEY.backLine;
        if (look.sideLine && side) key = KEY.sideLine;
        if (
          look.speckles &&
          !back &&
          !side &&
          (x + y) % look.speckles.every === 0
        )
          key = KEY.speckles;
        if (look.backSpots && back && x % look.backSpots.every === 1)
          key = KEY.backSpots;
        if (look.sideSpots && side && x % look.sideSpots.every === 1)
          key = KEY.sideSpots;
        if (look.bands && x % look.bands.every === 0) {
          key = bandKeys[(x / look.bands.every) % bandKeys.length];
          if (look.bands.spot && !back && !side && y === top + 1) key = 'y';
        }
        if (look.saddle) {
          const mid = Math.floor(bodyEnd / 2);
          const half = Math.max(1, Math.round(bodyEnd / 6));
          if (Math.abs(x - mid) <= half && !side) key = KEY.saddle;
          if (x <= 1 && !back) key = KEY.saddle;
        }
        if (look.eyes && !side) {
          const big = look.eyes.size === 'big' && bodyRows >= 3;
          const left = bodyEnd - (big ? 3 : 2);
          if (x >= left && x <= bodyEnd - 1) {
            if (big) {
              key = y === top + 1 && x === left + 1 ? KEY.pupil : KEY.ring;
            } else if (y === top) {
              key = x === left ? KEY.ring : KEY.pupil;
            } else if (y === top + 1 && bodyRows >= 3) {
              key = KEY.ring;
            }
          }
        }
      }
      grid[y][x] = key;
    }
  }

  // Spines along the top, feelers at both ends, legs along the bottom.
  if (look.spines) {
    for (let x = 1; x <= bodyEnd; x += 2) grid[0][x] = KEY.spines;
  }
  if (look.feelers) {
    grid[0][1] = KEY.feelers;
    grid[0][bodyEnd] = KEY.feelers;
  }
  // Legs in groups with gaps between, as real ones are: a clasper at the
  // tail, prolegs in the middle, true legs behind the head.
  const front = bodyEnd % 2 ? bodyEnd : bodyEnd - 1;
  const middle = Math.floor(front / 4) * 2 + 1;
  const legs = [1, middle, front];
  if (length > 12) legs.push(middle - 2, front - 2);
  for (const x of legs) grid[height - 1][x] = KEY.legs;

  return { rows: grid.map((r) => r.join('')), palette };
};

const EARLY: Record<EarlyLook, PlantSpriteDef> = {
  speck: {
    name: 'Early caterpillar: a tiny dark speck',
    palette: { b: '#4a4038', h: '#1e1e1e', l: '#2b2421' },
    rows: ['.bbbh.', 'bbbbhh', '.l.l..'],
  },
  dropping: {
    name: 'Early swallowtail caterpillar: like a bird dropping',
    palette: { b: '#2b2b2b', w: '#f2f0ea', l: '#1a1a1a' },
    rows: ['.bwwb.', 'bbwwbb', '.l.l..'],
  },
  slug: {
    name: 'Early caterpillar: a tiny green slug',
    palette: { b: '#8bc34a', l: '#5d8a2f' },
    rows: ['.bbbb.', 'bbbbbb', '.l.l..'],
  },
};

const cache = new Map<PlotId, readonly PlantSpriteDef[]>();

/**
 * A species' caterpillar at its three instar sizes, smallest first: the
 * shared early speck, then its own middle and late look.
 */
export const caterpillarSprites = (plot: PlotId): readonly PlantSpriteDef[] => {
  const cached = cache.get(plot);
  if (cached) return cached;
  const { name, look, early } = CATERPILLARS[plot];
  const sprites = [
    EARLY[early],
    { name: `${name} (middle instar)`, ...draw(look, 11, 2) },
    { name, ...draw(look, 16, 4) },
  ];
  cache.set(plot, sprites);
  return sprites;
};

/** Most caterpillars drawn on a plot; the line under them has the count. */
export const MAX_SHOWN = 8;

/**
 * How many to draw: one per plant up to MAX_SHOWN, filled in proportion to
 * how full the plot is, and at least one while any are growing.
 */
export const caterpillarsShown = (
  caterpillars: number,
  cap: number,
  plants: number
): number => {
  if (caterpillars < 1 || cap <= 0) return 0;
  const slots = Math.min(MAX_SHOWN, plants);
  return Math.max(1, Math.round(slots * Math.min(1, caterpillars / cap)));
};
