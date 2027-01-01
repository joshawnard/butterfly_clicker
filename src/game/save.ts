// Versioned saves. Each format change adds a step to `migrate`; anything
// missing is filled from a fresh game, so new resources and buildings load
// as 0.

import { FIND_IDS, KEEPSAKE_IDS, TRADER } from './rareGoods';
import {
  HOME,
  RARE_POSTCARDS,
  SILVER_SCALE,
  STOP_IDS,
  WAYS,
} from './journeyRoute';
import {
  ACHIEVEMENT_IDS,
  AchievementId,
  BUFF_IDS,
  BUILDING_IDS,
  EVENTS,
  EVENT_IDS,
  GNOME_UPKEEP,
  JOBS,
  JOB_IDS,
  PLOT_IDS,
  PlotId,
  GOLDEN,
  RESOURCES,
  CHRYSALIS,
  DEVOTION,
  DEVOTION_LEVELS,
  devotionUpgradeId,
  MARKET,
  RESOURCE_IDS,
  TRADE_GOODS,
  UPGRADE_IDS,
  BuildingId,
  UPGRADES,
  UpgradeId,
} from './config';
import { wrapClock } from './daynight';
import { DEITY_IDS, DeityId } from './deities';
import { BANDS } from './species';
import { withLog } from './log';
import { normalizeJobs } from './reducer';
import {
  GameState,
  PlotState,
  SAVE_VERSION,
  TEXT_SIZES,
  DevotionState,
  EventsState,
  MarketState,
  GoldenState,
  JourneyLeg,
  JourneyState,
  SeasonsState,
  TraderOrder,
  TraderState,
  emptyTrader,
  FONTS,
  GARDEN_LOOKS,
  THEMES,
  createInitialState,
  emptyDevotion,
  emptyGolden,
  emptyJourney,
  emptyMarket,
  emptyPlot,
  mergeDeep,
} from './state';
import { catchUp } from './offline';

export const SAVE_KEY = 'butterflyClickerSave';
/** The oldest builds stored each resource under its own key. */
export const LEGACY_KEYS = ['currency', 'fertilizer', 'water'] as const;

type Json = Record<string, unknown>;

const isObject = (v: unknown): v is Json =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const num = (v: unknown, fallback = 0): number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : fallback;

/** Plots whose ids changed between save versions. */
export const RENAMED_PLOTS: Record<string, string> = {
  // v1's fourth plot; its Red-spotted Purple became the Tiger Swallowtail.
  cottonwood: 'blackCherry',
};

const renameKeys = (value: unknown): unknown => {
  if (!isObject(value)) return value;
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [RENAMED_PLOTS[k] ?? k, v])
  );
};

/**
 * v1 → v2: four plots became twenty species. Plots keep their host plant;
 * cottonwood moves to black cherry. Species added in between start locked
 * but can still be bought in order. Crystal Vaults become Nectar Feeders
 * under the same id, so nothing else changes.
 */
export const migrateV1 = (data: Json): Json => ({
  ...data,
  plots: renameKeys(data.plots),
  version: 2,
});

/**
 * v0: the pre-engine save (`butterflyClickerSave` with currency, gnomeData,
 * unlocks, …) or the even older per-key values. Butterflies and caterpillars
 * were never saved then, so they start at 0.
 */
export const migrateV0 = (data: Json, seed: number): GameState => {
  const base = createInitialState(seed);
  const byPlot = (v: unknown) => (isObject(v) ? (renameKeys(v) as Json) : {});
  const plots = byPlot(data.plots);
  const unlocks = byPlot(data.unlocks);
  const inventory = byPlot(data.inventory);
  const kaleidoscopes = byPlot(data.kaleidoscopes);
  const gnomes = isObject(data.gnomeData) ? data.gnomeData : {};

  const plotState = Object.fromEntries(
    PLOT_IDS.map((id): [string, PlotState] => {
      const old = isObject(plots[id]) ? (plots[id] as Json) : {};
      const seeds = isObject(inventory[id]) ? (inventory[id] as Json).seeds : 0;
      return [
        id,
        {
          ...emptyPlot(),
          unlocked: unlocks[id] === true,
          seeds: num(seeds),
          plants: num(old.plants),
          kaleidoscopes: num(kaleidoscopes[id]),
        },
      ];
    })
  ) as GameState['plots'];

  const upgrades: UpgradeId[] = [];
  if (unlocks.gnome_village === true) upgrades.push('gnomeVillage');
  if (unlocks.iron_pickaxes === true) upgrades.push('ironPickaxes');

  return {
    ...base,
    resources: {
      ...base.resources,
      crystalis: num(data.currency),
      fertilizer: num(data.fertilizer),
      water: num(data.water, base.resources.water),
    },
    plots: plotState,
    population: num(gnomes.totalHired),
    jobs: {
      ...base.jobs,
      composter: num(gnomes.workingFertilizer),
      waterCarrier: num(gnomes.workingWater),
    },
    buildings: { ...base.buildings, gnomeHut: num(gnomes.huts) },
    upgrades,
  };
};

/** Clamps everything to valid values and drops unknown ids. */
export const sanitize = (state: GameState): GameState => {
  const fresh = createInitialState(state.rngSeed);
  const cleanRecord = <K extends string>(
    keys: readonly K[],
    value: Record<K, number>
  ) =>
    Object.fromEntries(keys.map((k) => [k, num(value?.[k])])) as Record<
      K,
      number
    >;

  const plots = Object.fromEntries(
    PLOT_IDS.map((id) => {
      const p = { ...emptyPlot(), ...(state.plots?.[id] ?? {}) };
      return [
        id,
        {
          unlocked: p.unlocked === true,
          seeds: num(p.seeds),
          plants: num(p.plants),
          caterpillars: num(p.caterpillars),
          chrysalises: num(p.chrysalises),
          readyIn: Math.min(
            CHRYSALIS.readySec,
            num(p.readyIn, CHRYSALIS.readySec)
          ),
          ready: Math.min(CHRYSALIS.maxReady - 1, Math.floor(num(p.ready))),
          butterflies: num(p.butterflies),
          kaleidoscopes: num(p.kaleidoscopes),
        },
      ];
    })
  ) as GameState['plots'];

  return normalizeJobs({
    ...fresh,
    ...state,
    version: SAVE_VERSION,
    resources: cleanRecord(RESOURCE_IDS, state.resources),
    plots,
    population: Math.floor(num(state.population)),
    settings: {
      numberFormat: state.settings?.numberFormat === 'full' ? 'full' : 'short',
      textSize: (TEXT_SIZES as readonly string[]).includes(
        state.settings?.textSize
      )
        ? state.settings.textSize
        : fresh.settings.textSize,
      font: (FONTS as readonly string[]).includes(state.settings?.font)
        ? state.settings.font
        : fresh.settings.font,
      gardenLook: (GARDEN_LOOKS as readonly string[]).includes(
        state.settings?.gardenLook
      )
        ? state.settings.gardenLook
        : fresh.settings.gardenLook,
      theme: (THEMES as readonly string[]).includes(state.settings?.theme)
        ? state.settings.theme
        : 'auto',
      collapsedBands: [
        ...new Set(
          (Array.isArray(state.settings?.collapsedBands)
            ? state.settings.collapsedBands
            : []
          ).filter((b) => BANDS.some((band) => band.id === b))
        ),
      ],
    },
    jobs: cleanRecord(JOB_IDS, state.jobs),
    buildings: cleanRecord(BUILDING_IDS, state.buildings),
    upgrades: withDevotionUpgrades(
      withWorkshopCrafts(
        [...new Set(state.upgrades ?? [])].filter((id) =>
          (UPGRADE_IDS as readonly string[]).includes(id)
        ),
        state.buildings
      ),
      cleanDevotion(state.devotion)
    ),
    achievements: [...new Set(state.achievements ?? [])].filter(
      (id): id is AchievementId =>
        (ACHIEVEMENT_IDS as readonly string[]).includes(id)
    ),
    buffs: (Array.isArray(state.buffs) ? state.buffs : []).filter(
      (b) =>
        (BUFF_IDS as readonly string[]).includes(b?.id) && num(b.remaining) > 0
    ),
    log: Array.isArray(state.log) ? state.log : [],
    events: cleanEvents(state.events),
    devotion: cleanDevotion(state.devotion),
    seasons: cleanSeasons(state.seasons),
    golden: cleanGolden(state.golden),
    journey: cleanJourney(state.journey),
    trader: cleanTrader(state.trader),
    market: cleanMarket(state.market),
    gardenExpansions: Math.min(60, Math.floor(num(state.gardenExpansions))),
    rngSeed: num(state.rngSeed, fresh.rngSeed) >>> 0,
    gardenSeed: num(state.gardenSeed, fresh.rngSeed) >>> 0,
    clock: wrapClock(num(state.clock, fresh.clock)),
    averageLight: false,
    offlineSummary: null,
    lastFind: null,
  });
};

/** Drops running events this version doesn't know, or on unknown plots. */
const cleanEvents = (e: Partial<EventsState> | undefined): EventsState => {
  const cooldowns = isObject(e?.cooldowns) ? e.cooldowns : {};
  return {
    timer: num(e?.timer),
    active: (Array.isArray(e?.active) ? e.active : []).filter(
      (a) =>
        (EVENT_IDS as readonly string[]).includes(a?.id) &&
        num(a.remaining) > 0 &&
        (EVENTS[a.id].plotEffects
          ? (PLOT_IDS as readonly unknown[]).includes(a.plot)
          : true)
    ),
    cooldowns: Object.fromEntries(
      EVENT_IDS.filter((id) => num(cooldowns[id]) > 0).map((id) => [
        id,
        num(cooldowns[id]),
      ])
    ),
  };
};

const cleanOrder = (o: unknown): TraderOrder | null =>
  isObject(o) &&
  (TRADE_GOODS as readonly unknown[]).includes(o.good) &&
  num(o.amount) >= 1
    ? {
        good: o.good as TraderOrder['good'],
        amount: num(o.amount),
        reward: num(o.reward),
      }
    : null;

/** Market state from a save: anything missing or out of range is reset. */
const cleanMarket = (m: Partial<MarketState> | undefined): MarketState => {
  const fresh = emptyMarket();
  if (!isObject(m)) return fresh;
  const clamp = (v: unknown, lo: number, hi: number, d: number) =>
    Math.min(hi, Math.max(lo, num(v, d)));
  return {
    drift: Object.fromEntries(
      TRADE_GOODS.map((g) => [
        g,
        clamp(m.drift?.[g], 1 - MARKET.drift, 1 + MARKET.drift, 1),
      ])
    ) as MarketState['drift'],
    stock: Object.fromEntries(
      TRADE_GOODS.map((g) => [g, clamp(m.stock?.[g], 0, 1, 1)])
    ) as MarketState['stock'],
    purse: clamp(m.purse, 0, 1, 1),
    nextShift: clamp(m.nextShift, 0, MARKET.shiftSec, MARKET.shiftSec),
    trades: Math.floor(num(m.trades)),
    order: cleanOrder(m.order),
  };
};

/** Devotion upgrades match the level: earned ones kept, unearned ones gone. */
const withDevotionUpgrades = (
  upgrades: UpgradeId[],
  devotion: DevotionState
): UpgradeId[] => {
  const earned: UpgradeId[] = devotion.deity
    ? DEVOTION_LEVELS.filter((at) => devotion.level >= at).map((at) =>
        devotionUpgradeId(devotion.deity!, at)
      )
    : [];
  return [...upgrades.filter((id) => !UPGRADES[id].devotion), ...earned];
};

const isDeity = (v: unknown): v is DeityId =>
  (DEITY_IDS as readonly unknown[]).includes(v);

/**
 * One reward for each season. Saves from before rewards grew listed each deity
 * once, so any seasons unaccounted for go to the first deity finished with.
 */
const cleanSeasons = (
  seasons: Partial<SeasonsState> | undefined
): SeasonsState => {
  const count = Math.floor(num(seasons?.count));
  const listed = seasons?.blessings;
  const blessings = (Array.isArray(listed) ? listed : [])
    .filter(isDeity)
    .slice(0, count);
  while (blessings.length > 0 && blessings.length < count)
    blessings.unshift(blessings[0]);
  return { count, blessings };
};

const cleanTrader = (t: Partial<TraderState> | undefined): TraderState => {
  const fresh = emptyTrader();
  if (!isObject(t)) return fresh;
  const known = <T extends string>(list: unknown, ids: readonly T[]): T[] =>
    ids.filter((id) => Array.isArray(list) && list.includes(id));
  const keepsakes = known(t.keepsakes, KEEPSAKE_IDS);
  const visit = isObject(t.visit)
    ? (t.visit as Partial<NonNullable<TraderState['visit']>>)
    : null;
  const left = Math.min(TRADER.staySec, num(visit?.left));
  return {
    nextIn: Math.min(TRADER.maxGapSec, num(t.nextIn, fresh.nextIn)),
    visit:
      visit && left > 0
        ? {
            left,
            finds: known(visit.finds, FIND_IDS),
            keepsake:
              KEEPSAKE_IDS.find(
                (id) => id === visit.keepsake && !keepsakes.includes(id)
              ) ?? null,
          }
        : null,
    last: known(t.last, FIND_IDS),
    keepsakes,
    compass: t.compass === true,
  };
};

const cleanGolden = (g: Partial<GoldenState> | undefined): GoldenState => {
  const fresh = emptyGolden();
  if (!isObject(g)) return fresh;
  const isPlot = (v: unknown): v is PlotId =>
    (PLOT_IDS as readonly unknown[]).includes(v);
  return {
    ripeness: Math.min(GOLDEN.ripeSec, num(g.ripeness)),
    levels: Object.fromEntries(
      PLOT_IDS.map((id) => [id, Math.floor(num(g.levels?.[id]))]).filter(
        ([, level]) => (level as number) > 0
      )
    ),
    dust: Math.floor(num(g.dust)),
    opened: Math.floor(num(g.opened)),
    reveal: isPlot(g.reveal) ? g.reveal : null,
  };
};

const cleanJourney = (j: Partial<JourneyState> | undefined): JourneyState => {
  const fresh = emptyJourney();
  if (!isObject(j)) return fresh;
  const leg = isObject(j.leg) ? (j.leg as Partial<JourneyLeg>) : null;
  const to = Math.floor(num(leg?.to));
  const total = num(leg?.total);
  return {
    at: Math.min(HOME, Math.floor(num(j.at))),
    leg:
      leg && to >= 1 && to <= HOME && leg.way && leg.way in WAYS
        ? {
            to,
            way: leg.way,
            total,
            left: Math.min(total, num(leg.left)),
            size: Math.floor(num(leg.size)),
          }
        : null,
    trips: Math.floor(num(j.trips)),
    postcards: [
      ...new Set(Array.isArray(j.postcards) ? j.postcards : []),
    ].filter(
      (id) =>
        (STOP_IDS as readonly string[]).includes(id) || id in RARE_POSTCARDS
    ),
    sent: Math.floor(num(j.sent)),
    scales: Math.min(SILVER_SCALE.max, Math.floor(num(j.scales))),
    // Already opened, and in the journal: nothing is lost.
    news: null,
  };
};

/** Gardens from before the golden chrysalis: it has been ripening all along. */
const withGolden = (json: Json): Json =>
  isObject(json.golden)
    ? json
    : {
        ...json,
        golden: {
          ripeness: num(isObject(json.stats) ? json.stats.timePlayed : 0),
        },
      };

const cleanDeities = (list: unknown): DeityId[] => [
  ...new Set((Array.isArray(list) ? list : []).filter(isDeity)),
];

/** v4 added deities; anything odd in a saved devotion is dropped. */
const cleanDevotion = (
  d: Partial<DevotionState> | undefined
): DevotionState => {
  const fresh = emptyDevotion();
  if (!isObject(d)) return fresh;
  const deity = isDeity(d.deity) ? d.deity : null;
  return {
    deity,
    progress: deity ? num(d.progress) : 0,
    complete: deity !== null && d.complete === true,
    delivered: deity
      ? Object.fromEntries(
          RESOURCE_IDS.filter((r) => num(d.delivered?.[r]) > 0).map((r) => [
            r,
            num(d.delivered?.[r]),
          ])
        )
      : {},
    stalled:
      deity && (RESOURCE_IDS as readonly unknown[]).includes(d.stalled)
        ? d.stalled!
        : null,
    renounced: Math.floor(num(d.renounced)),
    level: deity ? Math.min(DEVOTION.maxLevel, Math.floor(num(d.level))) : 0,
    wondersBuilt: cleanDeities(d.wondersBuilt),
    // Older saves didn't keep count: you followed whoever you follow now,
    // and whoever you built for.
    followed: cleanDeities([
      ...cleanDeities(d.followed),
      ...cleanDeities(d.wondersBuilt),
      ...(deity ? [deity] : []),
    ]),
  };
};

/**
 * v2 → v3: gnomes now eat Mushrooms. Older villages start with a full
 * pantry, and enough gnomes become Foragers (idle ones first, then from the
 * busiest jobs) to keep everyone fed.
 */
export const migrateV2 = (data: Json): Json => {
  const population = Math.floor(num(data.population));
  const jobs: Record<string, number> = Object.fromEntries(
    JOB_IDS.map((job) => [
      job,
      Math.floor(num(isObject(data.jobs) ? data.jobs[job] : 0)),
    ])
  );
  const want = Math.min(
    population,
    Math.ceil(
      (population * GNOME_UPKEEP.perGnomePerSec) / JOBS.forager.produces!.rate
    ) + (population > 0 ? 1 : 0)
  );
  const idle = Math.max(
    0,
    population - Object.values(jobs).reduce((a, b) => a + b, 0)
  );
  let foragers = Math.min(want, idle);
  while (foragers < want) {
    const busiest = JOB_IDS.filter((j) => j !== 'forager' && jobs[j] > 0).sort(
      (a, b) => jobs[b] - jobs[a]
    )[0];
    if (!busiest) break;
    jobs[busiest] -= 1;
    foragers += 1;
  }
  jobs.forager = foragers;
  return {
    ...data,
    jobs,
    resources: {
      ...(isObject(data.resources) ? data.resources : {}),
      mushrooms: RESOURCES.mushrooms.baseCap,
    },
    version: 3,
  };
};

/**
 * Workshops used to unlock with their raw-goods discovery. Saves that built
 * one before the craft upgrades existed get the craft for free.
 */
const WORKSHOP_CRAFTS = {
  gemWorkshop: 'gemCutting',
  pottingShed: 'soilMixing',
  potteryKiln: 'pottery',
} as const satisfies Partial<Record<BuildingId, UpgradeId>>;

const withWorkshopCrafts = (
  upgrades: UpgradeId[],
  buildings: Partial<Record<BuildingId, number>> | undefined
): UpgradeId[] => {
  const crafts = Object.entries(WORKSHOP_CRAFTS)
    .filter(([b]) => num(buildings?.[b as BuildingId]) > 0)
    .map(([, craft]) => craft);
  return [...new Set([...upgrades, ...crafts])];
};

export const migrate = (data: unknown, seed = Date.now()): GameState => {
  if (!isObject(data)) return createInitialState(seed);
  if (typeof data.version !== 'number') return sanitize(migrateV0(data, seed));
  let json = data;
  if ((json.version as number) < 2) json = migrateV1(json);
  const fed = (json.version as number) < 3 && num(json.population) > 0;
  if ((json.version as number) < 3) json = migrateV2(json);
  const state = sanitize(
    mergeDeep(createInitialState(seed), withGolden(json) as Partial<GameState>)
  );
  return fed
    ? withLog(
        state,
        'event',
        `Gnomes now eat Mushrooms! ${state.jobs.forager} became Foragers to keep the village fed.`
      )
    : state;
};

export const serialize = (state: GameState, now = Date.now()): string => {
  const { offlineSummary: _ignored, ...persisted } = state;
  return JSON.stringify({ ...persisted, lastSaved: now });
};

export const deserialize = (raw: string, seed = Date.now()): GameState =>
  migrate(JSON.parse(raw), seed);

/** Runs the time since the last save (capped), without random events. */
export const applyOfflineProgress = (
  state: GameState,
  now = Date.now()
): GameState => {
  if (state.lastSaved === null) return state;
  return catchUp(state, (now - state.lastSaved) / 1000);
};

export const loadGame = (
  storage: Pick<Storage, 'getItem'> = localStorage,
  now = Date.now()
): GameState => {
  const raw = storage.getItem(SAVE_KEY);
  if (raw) {
    try {
      return applyOfflineProgress(deserialize(raw, now), now);
    } catch (e) {
      console.error('Could not read the saved game; starting fresh.', e);
      return createInitialState(now);
    }
  }
  const legacy = Object.fromEntries(
    LEGACY_KEYS.map((key) => [key, Number(storage.getItem(key)) || 0])
  );
  if (Object.values(legacy).some((v) => v > 0)) return migrate(legacy, now);
  return createInitialState(now);
};

export const saveGame = (
  state: GameState,
  storage: Pick<Storage, 'setItem' | 'removeItem'> = localStorage,
  now = Date.now()
) => {
  storage.setItem(SAVE_KEY, serialize(state, now));
  for (const key of LEGACY_KEYS) storage.removeItem(key);
};

export const clearSave = (
  storage: Pick<Storage, 'removeItem'> = localStorage
) => storage.removeItem(SAVE_KEY);

const toBase64 = (text: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)));

const fromBase64 = (b64: string) =>
  new TextDecoder().decode(
    Uint8Array.from(atob(b64.trim()), (c) => c.charCodeAt(0))
  );

export const exportSave = (state: GameState, now = Date.now()) =>
  toBase64(serialize(state, now));

/** Throws if the text isn't an exported save. */
export const importSave = (text: string, seed = Date.now()): GameState => {
  const data: unknown = JSON.parse(fromBase64(text));
  if (!isObject(data)) throw new Error('Not a Butterfly Garden save.');
  return migrate(data, seed);
};
