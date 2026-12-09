// Balance guard: a bot clicking ~5 times a second from a fresh game should hit
// each milestone within these windows. If a formula change moves one outside
// its window, rebalance on purpose and update the window here.
import { plantCost, resourceCap } from './selectors';
import { simulate } from './simulate';
import { makeState } from './state';

const MINUTE = 60;

const WINDOWS = {
  'plot:fennel': [0.5 * MINUTE, 3 * MINUTE],
  gnomeVillage: [1.5 * MINUTE, 8 * MINUTE],
  firstGnome: [2 * MINUTE, 10 * MINUTE],
  'plot:milkweed': [4 * MINUTE, 15 * MINUTE],
  'plot:cottonwood': [10 * MINUTE, 40 * MINUTE],
} as const;

describe.each([1, 2, 3])('pacing with seed %d', (seed) => {
  const { milestones } = simulate(45 * MINUTE, seed);

  test.each(Object.entries(WINDOWS))('%s', (milestone, [min, max]) => {
    const t = milestones[milestone as keyof typeof milestones];
    expect(t).toBeDefined();
    expect(t!).toBeGreaterThanOrEqual(min);
    expect(t!).toBeLessThanOrEqual(max);
  });

  test('milestones come in order', () => {
    const order = [
      'plot:cabbage',
      'plot:fennel',
      'plot:milkweed',
      'plot:cottonwood',
    ] as const;
    const times = order.map((m) => milestones[m]!);
    expect([...times].sort((a, b) => a - b)).toEqual(times);
  });
});

test('cottonwood needs more fertilizer storage than the base cap', () => {
  const s = makeState({ plots: { cottonwood: { unlocked: true, seeds: 1 } } });
  expect(plantCost(s, 'cottonwood').fertilizer!).toBeGreaterThan(
    resourceCap(s, 'fertilizer')
  );
});
