import { giftPicture } from './giftArt';
import {
  canDepart,
  hasArrived,
  journeyOpen,
  legSeconds,
  partySize,
} from './journey';
import { MAP_HEIGHT, MAP_WIDTH, legDots, placeOf } from './journeyMap';
import {
  GIFT_IDS,
  HOME,
  RARE_POSTCARD_IDS,
  RIVER_MONARCHS,
  STOPS,
  STOP_IDS,
  postcardIncome,
} from './journeyRoute';
import { PLOT_IDS } from './config';
import { catchUp } from './offline';
import { postcardPicture } from './postcardArt';
import { gameReducer } from './reducer';
import { deserialize, serialize } from './save';
import { gardenIncome, hatchRate, speciesIncomePerGroup } from './selectors';
import { DeepPartial, GameState, makeState } from './state';
import { advance } from './tick';

const garden = (patch: DeepPartial<GameState> = {}) =>
  makeState({
    plots: {
      milkweed: {
        unlocked: true,
        plants: 5,
        kaleidoscopes: 10,
        butterflies: 1e6,
      },
    },
    ...patch,
  });
const send = (s: GameState, way: 'wind' | 'feed' = 'wind') =>
  gameReducer(s, { type: 'SEND_MONARCHS', way });
const open = (s: GameState) => gameReducer(s, { type: 'OPEN_MAIL' });
const landed = (s: GameState) => ({
  ...s,
  journey: {
    ...s.journey,
    leg: s.journey.leg && { ...s.journey.leg, left: 0 },
  },
});

test('the whole way takes about two days on the wind', () => {
  const hours = STOPS.reduce((n, s) => n + s.hours, 0);
  expect(hours).toBe(48);
  expect(legSeconds(1, 'feed')).toBe(legSeconds(1, 'wind') * 2);
});

describe('sending a party', () => {
  test('takes a group of Monarchs from the plot, never released ones', () => {
    const s = garden();
    const size = partySize(s);
    const next = send(s);
    expect(next.plots.milkweed.butterflies).toBe(1e6 - size);
    expect(next.plots.milkweed.kaleidoscopes).toBe(10);
    expect(next.journey.leg).toMatchObject({ to: 1, way: 'wind', size });
    expect(next.journey.postcards).toEqual(['canada']);
    // One party at a time.
    expect(send(next).journey).toEqual(next.journey);
  });

  test('needs enough waiting, and the Milkweed plot', () => {
    const few = garden({ plots: { milkweed: { unlocked: true } } });
    expect(canDepart(few)).toBe(false);
    expect(send(few).journey.leg).toBeNull();
    expect(journeyOpen(makeState())).toBe(false);
    expect(journeyOpen(makeState({ journey: { sent: 5 } }))).toBe(true);
  });
});

describe('the flight', () => {
  test('goes on as time passes, and then waits', () => {
    const s = advance(send(garden()), 1);
    expect(s.journey.leg!.left).toBe(legSeconds(1, 'wind') - 1);
    expect(open(s).journey.leg).not.toBeNull();
  });

  test('time away counts in full, past the limit on other progress', () => {
    const s = send(garden({ journey: { at: 5, sent: 1 } }));
    const almost = {
      ...s,
      journey: { ...s.journey, leg: { ...s.journey.leg!, left: 200 } },
    };
    const back = catchUp(almost, 300);
    expect(hasArrived(back)).toBe(true);
    expect(back.offlineSummary?.monarchsReached).toBe('Mexico');
    const far = catchUp(s, 11 * 3600);
    expect(far.journey.leg!.left).toBeCloseTo(3600);
  }, 20_000);
});

describe('what they send', () => {
  test('a postcard for a new stop, and a gift, or two if they fed', () => {
    for (const way of ['wind', 'feed'] as const) {
      const s = open(landed(send(garden(), way)));
      expect(s.journey.at).toBe(1);
      expect(s.journey.leg).toBeNull();
      expect(s.journey.postcards).toContain('minnesota');
      const gifts = s.journey.news!.gifts.map((g) => g.id);
      expect(gifts).toHaveLength(way === 'feed' ? 2 : 1);
      expect(new Set(gifts).size).toBe(gifts.length);
    }
  });

  test('over many trips, every gift and every postcard turns up', () => {
    let s = garden({
      upgrades: ['gnomeVillage', 'gemCutting', 'soilMixing', 'pottery'],
      journey: { sent: RIVER_MONARCHS },
    } as never);
    const gifts = new Set<string>();
    for (let i = 0; i < 1_500; i++) {
      s = {
        ...s,
        plots: {
          ...s.plots,
          milkweed: { ...s.plots.milkweed, butterflies: 1e6 },
        },
        resources: {
          ...s.resources,
          water: 0,
          fertilizer: 0,
          mushrooms: 0,
          clay: 1,
          geodes: 1,
        },
      };
      s = open(landed(send(s, i % 2 ? 'wind' : 'feed')));
      for (const g of s.journey.news!.gifts) gifts.add(g.id);
    }
    expect([...gifts].sort()).toEqual([...GIFT_IDS].sort());
    expect(s.journey.postcards).toHaveLength(18);
    expect(new Set(s.journey.postcards).size).toBe(18);
    expect(s.journey.scales).toBe(25);
    expect(s.journey.trips).toBe(Math.floor(1_500 / HOME));
  }, 30_000);

  test('home is where the next trip starts', () => {
    const s = send(garden({ journey: { at: HOME, sent: 1, trips: 1 } }));
    expect(s.journey.at).toBe(0);
    expect(s.journey.leg!.to).toBe(1);
  });
});

test('postcards, scales and floss do what they say', () => {
  const all = [...STOP_IDS, ...RARE_POSTCARD_IDS];
  expect(postcardIncome(all)).toBeCloseTo(0.42);
  const plain = garden();
  const s = garden({ journey: { postcards: all } });
  expect(gardenIncome(s)).toBeCloseTo(gardenIncome(plain) * 1.42);
  const scaly = garden({ journey: { scales: 10 } });
  expect(speciesIncomePerGroup(scaly, 'milkweed')).toBeCloseTo(
    speciesIncomePerGroup(plain, 'milkweed') * 1.2
  );
  const floss = garden({ buffs: [{ id: 'milkweedFloss', remaining: 9 }] });
  expect(hatchRate(floss, 'milkweed')).toBeCloseTo(
    hatchRate(plain, 'milkweed') * 1.5
  );
});

test('a new season keeps the whole journey, party and all', () => {
  const going = send(
    garden({
      plots: Object.fromEntries(
        PLOT_IDS.map((id) => [id, { unlocked: true, butterflies: 1e6 }])
      ),
      devotion: { deity: 'sun', complete: true, wondersBuilt: ['sun'] },
      journey: { at: 3, sent: 9, scales: 2, postcards: ['canada', 'snow'] },
    })
  );
  const s = gameReducer(going, { type: 'NEW_SEASON' });
  expect(s.seasons.count).toBe(1);
  expect(s.journey).toEqual(going.journey);
  expect(journeyOpen(s)).toBe(true);
});

test('saves keep it, and drop anything odd', () => {
  const s = send(garden());
  expect(deserialize(serialize(s)).journey).toEqual(s.journey);
  const odd = garden({
    journey: {
      at: 99,
      leg: { to: 40, way: 'swim', left: 5 },
      postcards: ['iowa', 'iowa', 'narnia'],
      scales: 400,
    },
  } as never);
  expect(deserialize(serialize(odd)).journey).toMatchObject({
    at: HOME,
    leg: null,
    postcards: ['iowa'],
    scales: 25,
  });
  const old = JSON.parse(serialize(garden()));
  delete old.journey;
  expect(deserialize(JSON.stringify(old)).journey.postcards).toEqual([]);
});

test('every picture is painted edge to edge, and every stop is on the map', () => {
  for (const id of [...STOP_IDS, ...RARE_POSTCARD_IDS]) {
    const { width, height, data } = postcardPicture(id);
    expect([width, height]).toEqual([64, 40]);
    for (let i = 3; i < data.length; i += 4)
      if (data[i] !== 255) throw new Error(`${id} has a hole in it`);
  }
  for (const id of GIFT_IDS)
    expect(giftPicture(id).data.some((v) => v > 0)).toBe(true);
  STOPS.forEach((_, i) => {
    const { x, y } = placeOf(i);
    expect(x > 0 && x < MAP_WIDTH && y > 0 && y < MAP_HEIGHT).toBe(true);
    if (i > 0) expect(legDots(i, 1).length).toBeGreaterThan(5);
  });
});
