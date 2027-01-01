// The map of the Monarch's journey: North America in pixels, where each stop
// is on it, and the path between them.

import { STOPS, StopId } from './journeyRoute';
import { Paintbox, Rgb, clamp01, mix } from './paintbox';
import type { Picture } from './shading';

export const MAP_WIDTH = 128;
export const MAP_HEIGHT = 120;

/** What the map covers, in degrees. */
const WEST = -112;
const NORTH = 53;
const ACROSS = 49;
const DOWN = 38;
const toX = (lon: number) => ((lon - WEST) * MAP_WIDTH) / ACROSS;
const toY = (lat: number) => ((NORTH - lat) * MAP_HEIGHT) / DOWN;

export interface Point {
  x: number;
  y: number;
}

/** Coastline, as longitude and latitude. */
const COAST: readonly (readonly [number, number])[] = [
  [-118, 56],
  [-56, 56],
  [-60, 50],
  [-65, 48],
  [-61, 46],
  [-66, 44],
  [-70, 43.5],
  [-70, 41.7],
  [-74, 40.5],
  [-75.5, 38],
  [-76, 35.2],
  [-78, 34],
  [-81, 32],
  [-81.3, 30],
  [-80, 27],
  [-80.4, 25.2],
  [-81.8, 26],
  [-82.8, 28],
  [-84, 30],
  [-86, 30.4],
  [-89, 30.3],
  [-89.5, 29.2],
  [-91.5, 29.4],
  [-94, 29.6],
  [-97, 28],
  [-97.3, 25.5],
  [-97.7, 22.5],
  [-96.3, 19.3],
  [-94.5, 18.2],
  [-92, 18.6],
  [-90.7, 19.5],
  [-90.3, 21],
  [-87, 21.4],
  [-87.5, 18.5],
  [-88.5, 14],
  [-94, 16.2],
  [-97, 15.9],
  [-100, 17],
  [-103.5, 18.3],
  [-105.5, 20.3],
  [-105.5, 22.5],
  [-108, 25],
  [-110.5, 28],
  [-113, 31],
  [-118, 34],
];

/** The Great Lakes: middle, then half their width and height, in degrees. */
const LAKES: readonly (readonly [number, number, number, number])[] = [
  [-87.5, 47.6, 3.4, 0.75],
  [-87, 43.8, 0.8, 2],
  [-82.3, 44.8, 1.3, 1.1],
  [-81.2, 42.2, 1.8, 0.5],
  [-77.8, 43.6, 1.5, 0.4],
];

const isLand = (x: number, y: number): boolean => {
  const lon = WEST + ((x + 0.5) * ACROSS) / MAP_WIDTH;
  const lat = NORTH - ((y + 0.5) * DOWN) / MAP_HEIGHT;
  if (
    LAKES.some(
      ([a, b, w, h]) => ((lon - a) / w) ** 2 + ((lat - b) / h) ** 2 < 1
    )
  )
    return false;
  let inside = false;
  COAST.forEach(([ax, ay], i) => {
    const [bx, by] = COAST[(i + 1) % COAST.length];
    if (
      ay > lat !== by > lat &&
      lon < ((bx - ax) * (lat - ay)) / (by - ay) + ax
    )
      inside = !inside;
  });
  return inside;
};

/** Dry tan in the west, green in the east, forest to the north, desert in
 *  the south-west and high ground along the left. */
const landColour = (x: number, y: number, rough: number): Rgb => {
  const lon = WEST + (x * ACROSS) / MAP_WIDTH;
  const lat = NORTH - (y * DOWN) / MAP_HEIGHT;
  // Ragged edges between one kind of country and the next.
  const edge = (v: number) => clamp01(v + (rough - 0.5) * 0.25);
  let c = mix('#d6bc78', '#80b25c', clamp01((lon + 103) / 14));
  c = mix(c, '#5c925c', 0.5 * edge((lat - 40) / 7));
  c = mix(c, '#ceaa68', 0.5 * edge((32 - lat) / 5) * edge((-95 - lon) / 5));
  c = mix(c, '#b09676', 0.55 * edge((-100 - lon) / 6) * edge((lat - 29) / 5));
  if (!isLand(x + 1, y) || !isLand(x, y + 1)) return mix(c, '#5c6c3e', 0.45);
  if (!isLand(x - 1, y) || !isLand(x, y - 1)) return mix(c, '#f6e6aa', 0.5);
  return c;
};

/** Paler in the shallows. */
const seaColour = (x: number, y: number): string =>
  isLand(x + 2, y) || isLand(x - 2, y) || isLand(x, y + 2) || isLand(x, y - 2)
    ? '#96cede'
    : '#68acce';

let picture: Picture | undefined;

/** The map itself, painted once. */
export const mapPicture = (): Picture => {
  if (picture) return picture;
  const art = new Paintbox(MAP_WIDTH, MAP_HEIGHT, 0);
  for (let y = 0; y < MAP_HEIGHT; y++)
    for (let x = 0; x < MAP_WIDTH; x++) {
      const fine = art.rnd(x, y);
      const rough = art.rnd(x >> 2, y >> 2);
      const land = isLand(x, y);
      const base = land ? landColour(x, y, rough) : seaColour(x, y);
      const [dark, light] = land
        ? ['#466e3c', '#faecaa']
        : ['#4682b4', '#bee2ec'];
      art.dot(
        x,
        y,
        mix(
          base,
          fine < 0.5 ? dark : light,
          Math.abs(fine - 0.5) * 0.21 + rough * 0.07
        ),
        0
      );
    }
  picture = art;
  return art;
};

/** Where each stop is, in map pixels. */
const PLACES: Record<StopId, readonly [number, number]> = {
  canada: [-97.2, 49.9],
  minnesota: [-95, 45.8],
  iowa: [-94, 42.2],
  missouri: [-93.6, 38.5],
  oklahoma: [-97.4, 35.5],
  texas: [-98.6, 30.8],
  mexico: [-100.3, 19.7],
  texasSpring: [-98.6, 30.8],
  arkansas: [-91.6, 34.8],
  illinois: [-88.6, 39.6],
  wisconsin: [-89.8, 44.4],
  home: [-97.2, 49.9],
};

export const placeOf = (stop: number): Point => {
  const [lon, lat] = PLACES[STOPS[stop].id];
  return { x: toX(lon), y: toY(lat) };
};

/** How far each leg bends off a straight line, in map pixels. */
const BENDS: Partial<Record<StopId, number>> = {
  minnesota: -1,
  iowa: -1,
  missouri: -1,
  oklahoma: -1,
  texas: -1,
  mexico: -2,
  texasSpring: 4,
  arkansas: 1,
  illinois: 1,
  wisconsin: 2,
  home: 2,
};

/** A point part of the way (0 to 1) along the leg that ends at a stop. */
export const pointOnLeg = (to: number, share: number): Point => {
  const a = placeOf(to - 1);
  const b = placeOf(to);
  const bend = Math.sin(share * Math.PI) * (BENDS[STOPS[to].id] ?? 0);
  return {
    x: a.x + (b.x - a.x) * share + bend,
    y: a.y + (b.y - a.y) * share,
  };
};

export interface PathDot extends Point {
  /** How far along the leg, 0 to 1. */
  share: number;
}

/** The leg as a row of whole map pixels: every one, or spaced out. */
export const legDots = (to: number, gap: number): PathDot[] => {
  const a = placeOf(to - 1);
  const b = placeOf(to);
  const length = Math.hypot(b.x - a.x, b.y - a.y);
  const dots: PathDot[] = [];
  for (let d = 1; d < length; d += gap) {
    const { x, y } = pointOnLeg(to, d / length);
    dots.push({ x: Math.round(x), y: Math.round(y), share: d / length });
  }
  return dots;
};
