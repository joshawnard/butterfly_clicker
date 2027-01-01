import {
  BaseResourceId,
  AchievementId,
  BUILDING_IDS,
  BuffId,
  BuildingId,
  EventId,
  JOB_IDS,
  JobId,
  PLOT_IDS,
  PlotId,
  ResourceId,
  SIGHTING,
  SightingOutcome,
  CHRYSALIS,
  MARKET,
  TRADE_GOODS,
  TradeGood,
  STARTING_RESOURCES,
  UpgradeId,
} from './config';
import { SUNRISE } from './daynight';
import { DeityId } from './deities';
import type { GiftId, PostcardId, Way } from './journeyRoute';
import { FindId, KeepsakeId, TRADER } from './rareGoods';
import { BandId } from './species';

export const SAVE_VERSION = 4;

export interface PlotState {
  unlocked: boolean;
  seeds: number;
  plants: number;
  /** Fractional: growth is continuous; the UI rounds down. */
  caterpillars: number;
  /** Caterpillars that have pupated, waiting to open into butterflies. */
  chrysalises: number;
  /** Seconds until the next chrysalis is ready to click; 0 means one is. */
  readyIn: number;
  /** Earlier ones still waiting to be clicked (see readyChrysalises). */
  ready: number;
  butterflies: number;
  /** Butterfly groups released into the Flower Garden. */
  kaleidoscopes: number;
}

export interface Stats {
  clicks: number;
  butterfliesHatched: number;
  crystalisEarned: number;
  timePlayed: number;
  eventsSeen: number;
  sightingsClicked: number;
  mushroomsForaged: number;
  gnomesLeft: number;
  /** Ready chrysalises clicked open. */
  chrysalisesOpened: number;
}

export interface HungerState {
  /** True while the pantry can't feed every gnome. */
  starving: boolean;
  /** Seconds spent starving so far. */
  seconds: number;
  /** Counts toward the next gnome leaving, once the grace period is over. */
  leaveTimer: number;
}

export const fedHunger = (): HungerState => ({
  starving: false,
  seconds: 0,
  leaveTimer: 0,
});

/** Your deity and its wonder. */
/** The Trading Post's prices and stock. */
export interface MarketState {
  /** Each good's price relative to usual, within 1 ± MARKET.drift. */
  drift: Record<TradeGood, number>;
  /** How full the trader's stock of each good is, 0–1. */
  stock: Record<TradeGood, number>;
  /** How full the trader's purse is, 0–1; selling is paid from it. */
  purse: number;
  /** Seconds until prices next change. */
  nextShift: number;
  /** Trades made, for achievements. */
  trades: number;
  /** What the trader is asking for, until it's filled or prices change. */
  order: TraderOrder | null;
}

export interface TraderOrder {
  good: TradeGood;
  amount: number;
  /** Nectar paid for filling it, set when it's posted. */
  reward: number;
}

export const emptyMarket = (): MarketState => ({
  drift: Object.fromEntries(TRADE_GOODS.map((g) => [g, 1])) as Record<
    TradeGood,
    number
  >,
  stock: Object.fromEntries(TRADE_GOODS.map((g) => [g, 1])) as Record<
    TradeGood,
    number
  >,
  purse: 1,
  nextShift: MARKET.shiftSec,
  trades: 0,
  order: null,
});

export interface DevotionState {
  deity: DeityId | null;
  /** Labor put into the wonder so far (see WONDER.labor). */
  progress: number;
  complete: boolean;
  /** Materials builders have used so far. */
  delivered: Partial<Record<ResourceId, number>>;
  /** What builders are waiting for, if anything. */
  stalled: ResourceId | null;
  /** Times you've renounced a deity; each one doubles the next price. */
  renounced: number;
  /** Every wonder you've ever finished, kept through renouncing. */
  wondersBuilt: DeityId[];
  /** Every deity you've ever followed. */
  followed: DeityId[];
  /** Offerings made to your deity, 0 to DEVOTION.maxLevel. */
  level: number;
}

export const emptyDevotion = (): DevotionState => ({
  deity: null,
  progress: 0,
  complete: false,
  delivered: {},
  stalled: null,
  renounced: 0,
  wondersBuilt: [],
  followed: [],
  level: 0,
});

/** What New Seasons have left you with. */
export interface SeasonsState {
  /** Times you've started the garden again. */
  count: number;
  /** Whose season reward each one earned, oldest first. A deity you've
   *  finished with more than once is here once for each time. */
  blessings: DeityId[];
}

/** The golden chrysalis and what it has given. Kept through New Seasons. */
export interface GoldenState {
  /** Seconds it has ripened, up to GOLDEN.ripeSec. */
  ripeness: number;
  /** Golden levels of each species that has any. */
  levels: Partial<Record<PlotId, number>>;
  /** Gold dust in hand. */
  dust: number;
  /** Golden chrysalises opened so far. */
  opened: number;
  /** The one just opened, until it's been admired. */
  reveal: PlotId | null;
}

export const emptyGolden = (): GoldenState => ({
  ripeness: 0,
  levels: {},
  dust: 0,
  opened: 0,
  reveal: null,
});

/** A party of Monarchs on its way from one stop to the next. */
export interface JourneyLeg {
  /** Index in STOPS of where it's going. */
  to: number;
  way: Way;
  /** Real seconds to go, and in all. At 0 it waits to be met. */
  left: number;
  total: number;
  /** How many Monarchs went. */
  size: number;
}

/** A gift, and what it came to when it was opened. */
export interface JourneyGift {
  id: GiftId;
  note: string;
}

/** The Monarch's journey. Kept through New Seasons. */
export interface JourneyState {
  /** Index in STOPS of the last stop reached. */
  at: number;
  leg: JourneyLeg | null;
  /** Round trips finished. */
  trips: number;
  postcards: PostcardId[];
  /** Monarchs sent, over every trip. */
  sent: number;
  /** Silver scales found. */
  scales: number;
  /** What the last arrival brought, until the next leg. */
  news: {
    stop: number;
    postcards: PostcardId[];
    gifts: JourneyGift[];
  } | null;
}

export const emptyJourney = (): JourneyState => ({
  at: 0,
  leg: null,
  trips: 0,
  postcards: [],
  sent: 0,
  scales: 0,
  news: null,
});

/** The trader's rare goods. Keepsakes are kept through New Seasons. */
export interface TraderState {
  /** Seconds until they're next due. */
  nextIn: number;
  /** What's left on the stall while they're here. */
  visit: {
    left: number;
    finds: FindId[];
    keepsake: KeepsakeId | null;
  } | null;
  /** What they brought last time, for a change next time. */
  last: FindId[];
  keepsakes: KeepsakeId[];
  /** A golden compass, waiting for the next flight. */
  compass: boolean;
}

export const emptyTrader = (): TraderState => ({
  nextIn: TRADER.firstSec,
  visit: null,
  last: [],
  keepsakes: [],
  compass: false,
});

export interface ActiveEvent {
  id: EventId;
  remaining: number;
  /** The plot a blessing landed on. */
  plot?: PlotId;
}

export interface EventsState {
  /** Seconds since the last roll. */
  timer: number;
  active: ActiveEvent[];
  cooldowns: Partial<Record<EventId, number>>;
}

export interface ActiveBuff {
  id: BuffId;
  remaining: number;
}

export interface SightingState {
  /** Seconds until the next rare sighting appears. */
  timer: number;
  /** The sighting on screen, if any; x and y are 0–1 across the screen. */
  active: {
    remaining: number;
    x: number;
    y: number;
    /** What clicking it gives, if the dev tools chose; otherwise it's luck. */
    outcome?: SightingOutcome;
  } | null;
}

export type LogKind = 'info' | 'warning' | 'event' | 'achievement';

export interface LogEntry {
  id: number;
  kind: LogKind;
  text: string;
}

export interface OfflineSummary {
  seconds: number;
  gained: Partial<Record<ResourceId, number>>;
  butterfliesHatched: number;
  /** Gnomes that left hungry while you were away. */
  gnomesLeft?: number;
  /** Share of the wonder built while away, 0–1. */
  wonderBuilt?: number;
  /** Butterflies that overwintered as chrysalises and opened on return. */
  overwintered?: number;
  /** The golden chrysalis ripened while you were away. */
  goldenRipe?: boolean;
  /** Where your Monarchs got to while you were away. */
  monarchsReached?: string;
  /** The trader came back with something rare. */
  traderCame?: boolean;
}

/** Interface text sizes, smallest first. `compact` is the default. */
export const TEXT_SIZES = ['compact', 'normal', 'large', 'xlarge'] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

/** How the Garden tab draws your plots: a card each, or beds in a meadow. */
export const GARDEN_LOOKS = ['cards', 'meadow'] as const;
export type GardenLook = (typeof GARDEN_LOOKS)[number];

export interface Settings {
  gardenLook: GardenLook;
  numberFormat: 'short' | 'full';
  textSize: TextSize;
  /** Bands of species folded to a one-line summary. */
  collapsedBands: BandId[];
  /** Light or dark colours; auto follows the device. */
  theme: Theme;
  /** The lettering: a web font, or `plain` for the device's own. */
  font: Font;
}

export const FONTS = [
  'nunito',
  'atkinson',
  'fredoka',
  'pixel',
  'plain',
] as const;
export type Font = (typeof FONTS)[number];

export const THEMES = ['auto', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

export interface GameState {
  version: number;
  resources: Record<ResourceId, number>;
  plots: Record<PlotId, PlotState>;
  population: number;
  jobs: Record<JobId, number>;
  buildings: Record<BuildingId, number>;
  upgrades: UpgradeId[];
  achievements: AchievementId[];
  stats: Stats;
  events: EventsState;
  sighting: SightingState;
  buffs: ActiveBuff[];
  log: LogEntry[];
  logSeq: number;
  rngSeed: number;
  /** Lays out the garden's boulders and decorations; never changes. */
  gardenSeed: number;
  /** The last raw good a mine click turned up; `seq` changes per find. */
  lastFind: {
    from: BaseResourceId;
    resource: ResourceId;
    amount: number;
    seq: number;
  } | null;
  /** True while plots are short of water, so the warning is logged once. */
  dry: boolean;
  /** Time of day in the garden, in seconds (see daynight.ts). */
  clock: number;
  /** True only while catching up on time away, which uses a day's average. */
  averageLight: boolean;
  hunger: HungerState;
  devotion: DevotionState;
  seasons: SeasonsState;
  golden: GoldenState;
  journey: JourneyState;
  market: MarketState;
  trader: TraderState;
  /** Times the Flower Garden has been expanded; each doubles its room. */
  gardenExpansions: number;
  settings: Settings;
  /** ms timestamp of the last save; used for offline progress. */
  lastSaved: number | null;
  /** Shown once after loading; never saved. */
  offlineSummary: OfflineSummary | null;
}

const zeroed = <K extends string>(keys: readonly K[]) =>
  Object.fromEntries(keys.map((k) => [k, 0])) as Record<K, number>;

export const emptyPlot = (): PlotState => ({
  unlocked: false,
  seeds: 0,
  plants: 0,
  caterpillars: 0,
  chrysalises: 0,
  readyIn: CHRYSALIS.readySec,
  ready: 0,
  butterflies: 0,
  kaleidoscopes: 0,
});

export const createInitialState = (seed = Date.now()): GameState => ({
  version: SAVE_VERSION,
  resources: { ...STARTING_RESOURCES },
  plots: Object.fromEntries(PLOT_IDS.map((id) => [id, emptyPlot()])) as Record<
    PlotId,
    PlotState
  >,
  population: 0,
  jobs: zeroed(JOB_IDS),
  buildings: zeroed(BUILDING_IDS),
  upgrades: [],
  achievements: [],
  lastFind: null,
  stats: {
    clicks: 0,
    butterfliesHatched: 0,
    crystalisEarned: 0,
    timePlayed: 0,
    eventsSeen: 0,
    sightingsClicked: 0,
    mushroomsForaged: 0,
    gnomesLeft: 0,
    chrysalisesOpened: 0,
  },
  events: { timer: 0, active: [], cooldowns: {} },
  sighting: { timer: SIGHTING.maxDelaySec, active: null },
  buffs: [],
  log: [],
  logSeq: 0,
  rngSeed: seed >>> 0,
  gardenSeed: seed >>> 0,
  dry: false,
  clock: SUNRISE,
  averageLight: false,
  hunger: fedHunger(),
  devotion: emptyDevotion(),
  seasons: { count: 0, blessings: [] },
  golden: emptyGolden(),
  journey: emptyJourney(),
  market: emptyMarket(),
  trader: emptyTrader(),
  gardenExpansions: 0,
  settings: {
    numberFormat: 'short',
    textSize: 'compact',
    collapsedBands: [],
    theme: 'auto',
    font: 'plain',
    gardenLook: 'meadow',
  },
  lastSaved: null,
  offlineSummary: null,
});

export type DeepPartial<T> = T extends (infer U)[]
  ? U[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** Deep-merges `patch` onto `base`. Arrays and primitives are replaced. */
export const mergeDeep = <T>(base: T, patch: DeepPartial<T> | undefined): T => {
  if (!isPlainObject(patch) || !isPlainObject(base)) {
    return (patch === undefined ? base : patch) as T;
  }
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    out[key] = isPlainObject(value)
      ? mergeDeep((base as Record<string, unknown>)[key], value)
      : value;
  }
  return out as T;
};

/** Test and fixture helper: a fresh game with selected fields overridden. */
export const makeState = (patch: DeepPartial<GameState> = {}, seed = 1) =>
  mergeDeep(createInitialState(seed), patch);
