// Balance guard: a bot playing from a fresh game should reach each tier
// within these windows. If a formula change moves one outside its window,
// rebalance on purpose and update the window here.
import { PLOTS, PLOT_IDS } from './config';
import { DEITY_IDS, DeityId } from './deities';
import { simulate } from './simulate';

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Non-stop play, clicking about 5 times a second. */
const ACTIVE_WINDOWS: Record<number, [number, number]> = {
  2: [1 * MINUTE, 6 * MINUTE],
  4: [8 * MINUTE, 30 * MINUTE],
  8: [25 * MINUTE, 90 * MINUTE],
};

/** A daily player: 2 active hours plus 8 hours of offline progress. */
const DAILY_WINDOWS: Record<number, [number, number]> = {
  12: [12 * HOUR, 3 * DAY],
  16: [24 * HOUR, 4 * DAY],
  // About six days, whoever you follow.
  20: [4.5 * DAY, 7.5 * DAY],
};

/** Big numbers should feel earned: trillions after a couple of days. */
const TRILLION_WINDOW: [number, number] = [36 * HOUR, 5 * DAY];

const expectWithin = (t: number | undefined, [min, max]: [number, number]) => {
  expect(t).toBeDefined();
  expect(t!).toBeGreaterThanOrEqual(min);
  expect(t!).toBeLessThanOrEqual(max);
};

describe.each([1, 2, 3])('active play, seed %d', (seed) => {
  const { milestones, state } = simulate(2 * HOUR, { seed });

  test.each(Object.entries(ACTIVE_WINDOWS))('tier %s', (tier, window) => {
    expectWithin(milestones[`tier:${Number(tier)}`], window);
  });

  test('the first sighting and gnome come early', () => {
    expect(milestones.firstSighting).toBeLessThan(15 * MINUTE);
    expect(milestones.firstGnome).toBeLessThan(30 * MINUTE);
  });

  test('a careful player keeps every gnome fed', () => {
    expect(state.population).toBeGreaterThan(0);
    expect(state.stats.gnomesLeft).toBe(0);
  });
});

describe('a daily player over five weeks', () => {
  const { milestones, state } = simulate(35 * DAY, {
    seed: 1,
    stepSec: 10,
    schedule: { activeSec: 2 * HOUR, offlineSec: 8 * HOUR },
  });

  test.each(Object.entries(DAILY_WINDOWS))('tier %s', (tier, window) => {
    expectWithin(milestones[`tier:${Number(tier)}`], window);
  });

  test('the first trillion Nectar takes a couple of days', () => {
    expectWithin(milestones['bank:1e12'], TRILLION_WINDOW);
  });

  test('quadrillions only arrive at the very end', () => {
    expect(PLOTS.nickerbean.unlockCost).toBeGreaterThanOrEqual(1e14);
    expect(milestones['bank:1e15'] ?? Infinity).toBeGreaterThan(
      milestones['tier:19']!
    );
  });

  test('species unlock in order', () => {
    const times = PLOT_IDS.map((id) => milestones[`plot:${id}`]!);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });

  test('every species is in the garden by the end', () => {
    for (const id of PLOT_IDS) {
      expect(
        state.plots[id].kaleidoscopes,
        PLOTS[id].butterfly
      ).toBeGreaterThan(0);
    }
  });
});

/** One five-week daily run per deity, shared by the tests below. */
const dailyRuns = new Map<DeityId, ReturnType<typeof simulate>>();
const dailyRun = (deity: DeityId) => {
  if (!dailyRuns.has(deity)) {
    dailyRuns.set(
      deity,
      simulate(35 * DAY, {
        seed: 1,
        stepSec: 10,
        deity,
        schedule: { activeSec: 2 * HOUR, offlineSec: 8 * HOUR },
      })
    );
  }
  return dailyRuns.get(deity)!;
};

describe.each(DEITY_IDS)('following %s', (deity) => {
  test('the shrine is mid-game and the wonder takes about a day', () => {
    const { milestones } = dailyRun(deity);
    // Ten species in: late in the first session, or early on day two.
    expectWithin(milestones.shrine, [1 * HOUR, 2 * DAY]);
    expectWithin(milestones.wonder! - milestones.shrine!, [12 * HOUR, 2 * DAY]);
  }, 600_000);

  test('every path still reaches the last species in its window', () => {
    const { milestones, state } = dailyRun(deity);
    expectWithin(milestones['tier:20'], DAILY_WINDOWS[20]);
    expect(state.stats.gnomesLeft).toBe(0);
  }, 600_000);
});

test('no deity runs far ahead of the others', () => {
  const lastSpecies = DEITY_IDS.map((d) => dailyRun(d).milestones['tier:20']!);
  // Within about a third of each other (times only resolve to whole days).
  expect(Math.min(...lastSpecies) / Math.max(...lastSpecies)).toBeGreaterThan(
    0.7
  );
}, 600_000);

test('active play reaches the shrine but not a finished wonder', () => {
  const { milestones } = simulate(3 * HOUR, { seed: 1, stepSec: 2 });
  expect(milestones.shrine).toBeLessThan(3 * HOUR);
  expect(milestones.wonder).toBeUndefined();
}, 600_000);
