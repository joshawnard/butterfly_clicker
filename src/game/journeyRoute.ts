// The Monarch's journey: where it goes, the postcards they send home, and the
// gifts they find on the way. How a leg works is in journey.ts.

import type { ResourceId } from './config';

export type StopId =
  | 'canada'
  | 'minnesota'
  | 'iowa'
  | 'missouri'
  | 'oklahoma'
  | 'texas'
  | 'mexico'
  | 'texasSpring'
  | 'arkansas'
  | 'illinois'
  | 'wisconsin'
  | 'home';

export type RarePostcardId =
  | 'northernLights'
  | 'nightRoost'
  | 'storm'
  | 'dayOfTheDead'
  | 'snow'
  | 'riverOfWings';

export type PostcardId = StopId | RarePostcardId;

export interface PostcardDef {
  name: string;
  title: string;
  fact: string;
}

export interface StopDef extends PostcardDef {
  id: StopId;
  /** What to call the place, if the postcard has a name of its own. */
  place?: string;
  /** Hours to fly here from the stop before, riding the wind. */
  hours: number;
}

/** In order, south for the winter and back again. Each fact was checked
 *  against the page linked above it. */
export const STOPS: readonly StopDef[] = [
  {
    id: 'canada',
    name: 'Canada',
    title: 'Setting off',
    // https://gazette.gc.ca/rp-pr/p2/2023/2023-12-20/html/sor-dors263-eng.html
    fact: 'Monarchs have been listed as endangered here since 2023.',
    hours: 0,
  },
  {
    id: 'minnesota',
    name: 'Minnesota',
    title: 'Lake country',
    // https://www.sos.mn.gov/about-minnesota/state-symbols/state-butterfly-monarch/
    fact: 'Minnesota made the Monarch its state butterfly.',
    hours: 2,
  },
  {
    id: 'iowa',
    name: 'Iowa',
    title: 'Tallgrass gold',
    // https://naturalresources.extension.iastate.edu/encyclopedia/prairie-restoration-habitat-headquarters
    fact: "Less than 0.1% of Iowa's original prairie is left.",
    hours: 2,
  },
  {
    id: 'missouri',
    name: 'Missouri',
    title: 'Ozark autumn',
    // https://mdc.mo.gov/magazines/conservationist/2017-09/butterfly-effect
    fact: 'Nectar from fall flowers helps build the fat they live on all winter.',
    hours: 3,
  },
  {
    id: 'oklahoma',
    name: 'Oklahoma',
    title: 'Follow the sun',
    // https://mdc.mo.gov/magazines/conservationist/2017-09/butterfly-effect
    fact: 'They steer by the sun, with a clock in their antennae.',
    hours: 3,
  },
  {
    id: 'texas',
    name: 'Texas',
    title: 'Hill Country rest',
    // https://www.tsl.texas.gov/ref/abouttx/symbols
    fact: 'The Monarch has been the state insect of Texas since 1995.',
    hours: 4,
  },
  {
    id: 'mexico',
    name: 'Mexico',
    title: 'The fir forest',
    // https://www.fws.gov/species/monarch-danaus-plexippus
    fact: "Most eastern Monarchs spend the winter clustered in Mexico's oyamel firs.",
    hours: 12,
  },
  {
    id: 'texasSpring',
    name: 'Texas in spring',
    place: 'Texas',
    title: 'First eggs',
    // https://tpwd.texas.gov/education/resources/keep-texas-wild/mysterious-monarchs/background-for-teachers
    fact: 'Back in Texas, they look for young milkweed to lay their eggs on.',
    hours: 9,
  },
  {
    id: 'arkansas',
    name: 'Arkansas',
    title: 'New wings',
    // https://www.arkansasheritage.com/blog/dah/2021/09/29/the-multifaceted-migration-of-the-monarch-butterfly
    fact: 'Many stop here to lay eggs. Their young carry on north.',
    hours: 4,
  },
  {
    id: 'illinois',
    name: 'Illinois',
    title: 'The school garden',
    // https://exhibits.museum.state.il.us/exhibits/symbols/insect.html
    fact: 'Schoolchildren asked for the Monarch as state insect. It was named in 1975.',
    hours: 4,
  },
  {
    id: 'wisconsin',
    name: 'Wisconsin',
    title: 'Summer pastures',
    // https://uwm.edu/field-station/bug-of-the-week/the-state-of-the-monarch/
    fact: 'From May through summer, several generations hatch here.',
    hours: 3,
  },
  {
    id: 'home',
    name: 'Home again',
    place: 'Canada',
    title: 'Great-grandchildren',
    // https://www.uaex.uada.edu/media-resources/news/2024/may/05-31-2024-ark-monarchs.aspx
    fact: 'It can take several generations to fly back north.',
    hours: 2,
  },
];

export const STOP_IDS = STOPS.map((s) => s.id);
/** The last stop is where the next trip sets off from. */
export const HOME = STOPS.length - 1;

export const placeName = (stop: number): string =>
  STOPS[stop].place ?? STOPS[stop].name;

/** `wind` is quicker; `feed` takes twice as long and finds twice the gifts. */
export type Way = 'wind' | 'feed';

export const WAYS: Record<
  Way,
  { label: string; doing: string; time: number; gifts: number }
> = {
  wind: {
    label: 'Ride the wind',
    doing: 'riding the wind',
    time: 1,
    gifts: 1,
  },
  feed: {
    label: 'Feed along the way',
    doing: 'feeding along the way',
    time: 2,
    gifts: 2,
  },
};

export interface RarePostcardDef extends PostcardDef {
  /** How to come by it. */
  hint: string;
  chance: number;
  /** Which legs might bring it. */
  on: (leg: { to: number; way: Way }, sentSoFar: number) => boolean;
}

/** Monarchs sent, over every trip, for the River of wings. */
export const RIVER_MONARCHS = 1_000_000;

const arrivingAt = (id: StopId) => (leg: { to: number }) =>
  STOPS[leg.to].id === id;

export const RARE_POSTCARDS: Record<RarePostcardId, RarePostcardDef> = {
  northernLights: {
    name: 'Northern lights',
    title: 'Under green skies',
    hint: 'Leaving Canada, 1 in 10',
    // https://archive.journeynorth.org/tm/monarch/RoostFallTemperatures.html
    fact: 'Monarchs migrate only by day. Nights are for resting.',
    chance: 0.1,
    on: arrivingAt('minnesota'),
  },
  nightRoost: {
    name: 'Night roost',
    title: 'A tree full of wings',
    hint: 'Feeding along the way, 1 in 10',
    // https://archive.journeynorth.org/tm/monarch/sl/17/text.html
    fact: 'Just before dark they gather in trees to sleep, sometimes by the thousands.',
    chance: 0.1,
    on: ({ way }) => way === 'feed',
  },
  storm: {
    name: 'Ahead of the storm',
    title: 'A tailwind south',
    hint: 'Riding the wind, 1 in 10',
    // https://archive.journeynorth.org/tm/monarch/FallMigrationColdFronts.html
    fact: 'They catch a free ride on the north wind behind a cold front.',
    chance: 0.1,
    on: ({ way }) => way === 'wind',
  },
  dayOfTheDead: {
    name: 'Day of the Dead',
    title: 'Candles and marigolds',
    hint: 'Reaching Mexico, 1 in 5',
    // https://www.fws.gov/story/monarchs-arrive-day-dead
    fact: 'They arrive around November 1. Some families see them as visiting souls.',
    chance: 0.2,
    on: arrivingAt('mexico'),
  },
  snow: {
    name: 'Snow on the firs',
    title: 'A long winter rest',
    hint: 'Winter in Mexico, 1 in 5',
    // https://pmc.ncbi.nlm.nih.gov/articles/PMC12003445/
    fact: 'Cool forest air slows them down, so their fat can last until spring.',
    chance: 0.2,
    on: arrivingAt('texasSpring'),
  },
  riverOfWings: {
    name: 'River of wings',
    title: 'Too many to count',
    hint: 'Send 1 million Monarchs',
    // https://archive.journeynorth.org/monarch/fall2015/monarch-butterfly-migration100815.html
    fact: 'When the wind turns north, Monarchs stream south by the thousands.',
    chance: 1,
    on: (_, sent) => sent >= RIVER_MONARCHS,
  },
};

export const RARE_POSTCARD_IDS = Object.keys(
  RARE_POSTCARDS
) as RarePostcardId[];

export const isRarePostcard = (id: PostcardId): id is RarePostcardId =>
  id in RARE_POSTCARDS;

export const postcardDef = (id: PostcardId): PostcardDef =>
  isRarePostcard(id) ? RARE_POSTCARDS[id] : STOPS[STOP_IDS.indexOf(id)];

/** Garden income each postcard adds, for good. */
export const POSTCARD_INCOME = 0.02;
export const RARE_POSTCARD_INCOME = 0.03;

export const postcardIncome = (ids: readonly PostcardId[]): number =>
  ids.reduce(
    (sum, id) =>
      sum + (isRarePostcard(id) ? RARE_POSTCARD_INCOME : POSTCARD_INCOME),
    0
  );

export type GiftId =
  | 'floss'
  | 'seeds'
  | 'gourd'
  | 'goldenrod'
  | 'milkCaps'
  | 'clay'
  | 'copal'
  | 'mould'
  | 'scale';

export interface GiftDef {
  name: string;
  description: string;
  /** Stores it tops up, and by how much of what they hold. */
  fills?: { stores: readonly ResourceId[]; share: number };
}

/** Free plants in a packet of Prairie seeds. */
export const GIFT_PLANTS = 3;
/** Nectar in a Goldenrod bundle, in seconds of what you earn. */
export const GOLDENROD_SEC = 30 * 60;

/** Silver scales: rare, and each raises Monarch income for good. */
export const SILVER_SCALE = { chance: 1 / 25, income: 0.02, max: 25 };

export const GIFTS: Record<GiftId, GiftDef> = {
  floss: {
    name: 'Milkweed floss',
    description: 'Hatching +50% for an hour',
  },
  seeds: {
    name: 'Prairie seeds',
    description: `${GIFT_PLANTS} free plants in a random plot`,
  },
  gourd: {
    name: 'Rain gourd',
    description: 'Fills half your Water store',
    fills: { stores: ['water'], share: 0.5 },
  },
  goldenrod: {
    name: 'Goldenrod bundle',
    description: '30 minutes of Nectar at once',
  },
  milkCaps: {
    name: 'Indigo milk caps',
    description: 'Fills half your Mushroom store',
    fills: { stores: ['mushrooms'], share: 0.5 },
  },
  clay: {
    name: 'River clay',
    description: 'Fills a quarter of Clay and Pots',
    fills: { stores: ['clay', 'clayPots'], share: 0.25 },
  },
  copal: {
    name: 'Copal',
    description: 'Fills a quarter of Resin and Amber',
    fills: { stores: ['geodes', 'prisms'], share: 0.25 },
  },
  mould: {
    name: 'Leaf mould',
    description: 'Fills half your Fertilizer store',
    fills: { stores: ['fertilizer'], share: 0.5 },
  },
  scale: {
    name: 'Silver scale',
    description: `Monarch income +2% for good, up to ${SILVER_SCALE.max} times`,
  },
};

export const GIFT_IDS = Object.keys(GIFTS) as GiftId[];
