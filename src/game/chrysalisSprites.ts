// Original pixel-art chrysalises for the plots, one per species, based on
// each butterfly's real pupa.
//
// Three real shapes: brush-foots (Monarch, Painted Lady, checkerspots…)
// hang head-down from a silk pad; swallowtails, whites and sulphurs stand
// upright in a silk girdle; hairstreaks and blues are small and squat.
// Each species is drawn from its shape and markings, plus a "ready" look:
// just before a butterfly emerges the case darkens or turns clear and its
// wing colour shows through. Same palette format as plantSprites.ts.

import type { PlotId } from './config';
import type { PlantSpriteDef } from './plantSprites';

type Shape = 'hanging' | 'girdled' | 'squat';

interface ChrysalisLook {
  shape: Shape;
  body: string;
  shade: string;
  /** A few spots or flecks (gold on a Monarch, black on a checkerspot). */
  spots?: string;
  /** A second spot colour, for two-tone markings. */
  spots2?: string;
  /** A band across the body (the Monarch's black-and-gold crown). */
  band?: [string, string];
  /** The wing colour that shows through when it's ready to open. */
  ready: string;
}

export const CHRYSALISES: Record<
  PlotId,
  { name: string; look: ChrysalisLook }
> = {
  cabbage: {
    name: 'Common Buckeye chrysalis: mottled brown and cream',
    look: {
      shape: 'hanging',
      body: '#a58a68',
      shade: '#6e5640',
      spots: '#ead9b8',
      ready: '#8f5a34',
    },
  },
  clover: {
    name: 'Clouded Sulphur chrysalis: green with a yellow line',
    look: {
      shape: 'girdled',
      body: '#8fc45a',
      shade: '#6a9a3f',
      spots: '#f0e070',
      ready: '#f2d14b',
    },
  },
  thistle: {
    name: 'Painted Lady chrysalis: grey-brown with gold flecks',
    look: {
      shape: 'hanging',
      body: '#9a8f7a',
      shade: '#6f6556',
      spots: '#e0b84a',
      ready: '#d0702a',
    },
  },
  nettle: {
    name: 'Red Admiral chrysalis: brown with gold bumps',
    look: {
      shape: 'hanging',
      body: '#7a6a58',
      shade: '#544838',
      spots: '#d8b04a',
      ready: '#2e2622',
    },
  },
  fennel: {
    name: 'Black Swallowtail chrysalis: green, angular, in a girdle',
    look: {
      shape: 'girdled',
      body: '#9cbf5a',
      shade: '#6f8f3a',
      spots: '#e8d05a',
      ready: '#1e1e1e',
    },
  },
  blackCherry: {
    name: 'Eastern Tiger Swallowtail chrysalis: brown like bark',
    look: {
      shape: 'girdled',
      body: '#8a6a48',
      shade: '#5e4630',
      ready: '#e8b830',
    },
  },
  willow: {
    name: 'Mourning Cloak chrysalis: tan-grey with pink-tipped points',
    look: {
      shape: 'hanging',
      body: '#8a7a6a',
      shade: '#5e5044',
      spots: '#d98aa0',
      ready: '#4a2a2a',
    },
  },
  violet: {
    name: 'Great Spangled Fritillary chrysalis: mottled brown',
    look: {
      shape: 'hanging',
      body: '#6a5038',
      shade: '#4a3626',
      spots: '#a8865c',
      ready: '#d0792a',
    },
  },
  milkweed: {
    name: 'Monarch chrysalis: jade green with a black-and-gold crown',
    look: {
      shape: 'hanging',
      body: '#5cc08a',
      shade: '#3f9a6a',
      spots: '#e8c34a',
      band: ['#1e1e1e', '#e8c34a'],
      ready: '#e07b2a',
    },
  },
  spicebush: {
    name: 'Spicebush Swallowtail chrysalis: green with a hooked head',
    look: {
      shape: 'girdled',
      body: '#7fb84a',
      shade: '#5a8a32',
      ready: '#22303e',
    },
  },
  pipevine: {
    name: 'Pipevine Swallowtail chrysalis: tan with gold flecks',
    look: {
      shape: 'girdled',
      body: '#a89060',
      shade: '#7a6640',
      spots: '#d8b84a',
      ready: '#1f2a3a',
    },
  },
  pricklyAsh: {
    name: 'Giant Swallowtail chrysalis: mottled brown, like a broken twig',
    look: {
      shape: 'girdled',
      body: '#7a6450',
      shade: '#544434',
      spots: '#a89070',
      ready: '#2b2416',
    },
  },
  turtlehead: {
    name: 'Baltimore Checkerspot chrysalis: white with black and orange spots',
    look: {
      shape: 'hanging',
      body: '#f0ece0',
      shade: '#c8c0b0',
      spots: '#1e1e1e',
      spots2: '#e8832a',
      ready: '#1e1e1e',
    },
  },
  whiteCedar: {
    name: "Hessel's Hairstreak chrysalis: small, round and brown",
    look: {
      shape: 'squat',
      body: '#7a5a3a',
      shade: '#5a4028',
      ready: '#3a6a2a',
    },
  },
  coontie: {
    name: 'Atala chrysalis: small, round and rust-red',
    look: {
      shape: 'squat',
      body: '#9a4a2a',
      shade: '#6a3018',
      ready: '#1e2a4a',
    },
  },
  plantain: {
    name: 'Bay Checkerspot chrysalis: pale, spotted orange and black',
    look: {
      shape: 'hanging',
      body: '#e8e2d2',
      shade: '#bdb5a3',
      spots: '#e8832a',
      spots2: '#1e1e1e',
      ready: '#3a1e14',
    },
  },
  prairieViolet: {
    name: 'Regal Fritillary chrysalis: mottled brown with pale spots',
    look: {
      shape: 'hanging',
      body: '#8a6a4a',
      shade: '#5e4630',
      spots: '#e0c08a',
      ready: '#c06a2a',
    },
  },
  lupine: {
    name: 'Karner Blue chrysalis: small, round and green',
    look: {
      shape: 'squat',
      body: '#8fc45a',
      shade: '#6a9a3f',
      ready: '#5a7acc',
    },
  },
  torchwood: {
    name: "Schaus' Swallowtail chrysalis: grey-brown, like a dry twig",
    look: {
      shape: 'girdled',
      body: '#8a7a62',
      shade: '#5e5242',
      spots: '#b8a882',
      ready: '#2b2416',
    },
  },
  nickerbean: {
    name: 'Miami Blue chrysalis: small and green, flecked pale',
    look: {
      shape: 'squat',
      body: '#7ab04a',
      shade: '#558a32',
      spots: '#b0d080',
      ready: '#6a8ad8',
    },
  },
};

/**
 * Each shape on a 7×11 grid: b body, s shade (its right edge), k the silk
 * pad or stem, g the silk girdle, and 1/2 where spots and the band go.
 */
const SHAPES: Record<Shape, string[]> = {
  hanging: [
    '...k...',
    '..bbb..',
    '.bbbbs.',
    'bb1bbbs',
    'bbbbbbs',
    'b2bbbbs',
    '.bbb1s.',
    '.bbbbs.',
    '..b2s..',
    '...s...',
    '.......',
  ],
  girdled: [
    '....b..',
    '...bb..',
    '..bbbs.',
    '.b1bbs.',
    '.bbbbbs',
    'gbbbbsg',
    '.bb2bs.',
    '.bbbbs.',
    '..b1s..',
    '..bbs..',
    '...k...',
  ],
  squat: [
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '.......',
    '..bbb..',
    '.b1bbs.',
    '.bbb2s.',
    '..bbs..',
    '...k...',
  ],
};

/** Which row of each shape the band crosses. */
const BAND_ROW: Record<Shape, number> = { hanging: 2, girdled: 2, squat: 7 };

const draw = (look: ChrysalisLook, ready: boolean): PlantSpriteDef['rows'] =>
  SHAPES[look.shape].map((row, y) =>
    [...row]
      .map((ch, x) => {
        // The band alternates its two colours, like the Monarch's gold-dotted
        // black crown.
        if (look.band && y === BAND_ROW[look.shape] && 'bs12'.includes(ch)) {
          return x % 2 === 0 ? 'x' : 'y';
        }
        if (ch === '1') return look.spots ? 'p' : ready ? 'r' : 'b';
        if (ch === '2') {
          if (look.spots2) return 'q';
          return look.spots ? 'p' : ready ? 'r' : 'b';
        }
        if (ready && ch === 'b') return 'r';
        if (ready && ch === 's') return 't';
        return ch;
      })
      .join('')
  );

/** A colour, darkened: the ready case's shaded edge. */
const darken = (hex: string, by = 0.65) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (shift: number) =>
    Math.round(((n >> shift) & 255) * by)
      .toString(16)
      .padStart(2, '0');
  return `#${c(16)}${c(8)}${c(0)}`;
};

const cache = new Map<PlotId, [PlantSpriteDef, PlantSpriteDef]>();

/** A species' chrysalis: as it hangs, and ready to open. */
export const chrysalisSprites = (
  plot: PlotId
): readonly [PlantSpriteDef, PlantSpriteDef] => {
  const cached = cache.get(plot);
  if (cached) return cached;
  const { name, look } = CHRYSALISES[plot];
  const palette: Record<string, string> = {
    b: look.body,
    s: look.shade,
    k: '#d9d2c0',
    g: '#e8e2d0',
    r: look.ready,
    t: darken(look.ready),
  };
  if (look.spots) palette.p = look.spots;
  if (look.spots2) palette.q = look.spots2;
  if (look.band) {
    palette.x = look.band[0];
    palette.y = look.band[1];
  }
  const sprites: [PlantSpriteDef, PlantSpriteDef] = [
    { name, palette, rows: draw(look, false) },
    { name: `${name} (ready to open)`, palette, rows: draw(look, true) },
  ];
  cache.set(plot, sprites);
  return sprites;
};

/** Most chrysalises drawn on a plot; the line under them has the count. */
export const MAX_CHRYSALISES_SHOWN = 6;

/** How many to draw: about one per ten, at least one, at most six. */
export const chrysalisesShown = (chrysalises: number): number =>
  chrysalises < 1
    ? 0
    : Math.min(MAX_CHRYSALISES_SHOWN, Math.max(1, Math.ceil(chrysalises / 10)));
