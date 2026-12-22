import { DAY_NIGHT, DAY_PHASES, GROWTH } from './config';
import {
  DAY_LENGTH,
  SUNRISE,
  crossing,
  phaseAt,
  phaseStart,
  shade,
  skyLight,
} from './daynight';
import { EVENT_ELIGIBLE, canTrigger, eligibleEvents } from './events';
import { gameReducer } from './reducer';
import { deserialize, serialize } from './save';
import {
  emergeRate,
  gardenIncome,
  jobProduction,
  plantWaterUse,
} from './selectors';
import { GameState, makeState } from './state';
import { advance, advanceBy } from './tick';

const garden = (clock: number): GameState =>
  makeState({
    clock,
    population: 5,
    jobs: { forager: 5 },
    upgrades: ['gnomeVillage'],
    resources: { mushrooms: 50 },
    plots: {
      cabbage: { unlocked: true, plants: 5, butterflies: 5, kaleidoscopes: 2 },
      clover: { unlocked: true, plants: 5 },
    },
  });
const at = (phase: (typeof DAY_PHASES)[number]) => garden(phaseStart(phase));

describe('the clock', () => {
  test('a day is twelve minutes, and a new game opens at sunrise', () => {
    expect(DAY_LENGTH).toBe(12 * 60);
    expect(phaseAt(makeState().clock)).toEqual({ phase: 'dawn', left: 30 });
    const later = advanceBy(makeState(), 31);
    expect(phaseAt(later.clock).phase).toBe('day');
  });

  test('comes back round, and is saved', () => {
    const s = garden(DAY_LENGTH - 1);
    expect(advanceBy(s, 3).clock).toBeCloseTo(2);
    expect(deserialize(serialize({ ...s, clock: 500 }, 0)).clock).toBe(500);
  });

  test('either the sun or the moon is always up, never both', () => {
    for (let t = 0; t < DAY_LENGTH; t += 1.5) {
      const up = [crossing('sun', t), crossing('moon', t)].filter(
        (x) => x !== null
      );
      expect(up.length).toBeGreaterThanOrEqual(1);
      if (t % 15 !== 0) expect(up).toHaveLength(1);
    }
    expect(skyLight(0).night).toBe(0);
    expect(skyLight(phaseStart('night') + 5).night).toBe(1);
    expect(skyLight(SUNRISE + 15)).toEqual({
      night: 0.5,
      glow: 1,
      morning: true,
    });
  });

  test('sunset colours the sky before dusk and lingers into the night', () => {
    const dusk = phaseStart('dusk');
    expect(skyLight(dusk - 60).glow).toBe(0);
    expect(skyLight(dusk - 15).glow).toBeGreaterThan(0.3);
    expect(skyLight(dusk + 15).glow).toBe(1);
    expect(skyLight(dusk + 15).morning).toBe(false);
    expect(skyLight(phaseStart('night') + 10).glow).toBeGreaterThan(0.3);
    expect(skyLight(phaseStart('night') + 60).glow).toBe(0);
  });
});

describe('what it changes', () => {
  test('day is for income; night is for hatching, water and mushrooms', () => {
    const [dusk, day, night] = [at('dusk'), at('day'), at('night')];
    expect(gardenIncome(day) / gardenIncome(dusk)).toBeCloseTo(1.1);
    expect(gardenIncome(night) / gardenIncome(dusk)).toBeCloseTo(0.9);
    expect(emergeRate(day)).toBe(GROWTH.emergeRate);
    expect(emergeRate(night)).toBeCloseTo(GROWTH.emergeRate * 1.15);
    expect(plantWaterUse(night) / plantWaterUse(day)).toBeCloseTo(0.75);
    expect(
      jobProduction(night, 'forager') / jobProduction(day, 'forager')
    ).toBeCloseTo(1.25);
  });

  test('wasps and songbirds sleep at night, but dev tools can wake them', () => {
    expect(eligibleEvents(at('day'))).toEqual(
      expect.arrayContaining(['waspRaid', 'songbird'])
    );
    const night = at('night');
    expect(EVENT_ELIGIBLE.waspRaid(night)).toBe(true);
    expect(eligibleEvents(night)).not.toContain('waspRaid');
    expect(eligibleEvents(night)).not.toContain('songbird');
    expect(eligibleEvents(night)).toContain('fairyGift');
    expect(canTrigger(night, 'waspRaid')).toBe(true);
  });

  test("time away earns the same whenever you left, at the day's average", () => {
    const earned = (s: GameState) =>
      advanceBy(s, 200, { events: false }).resources.crystalis;
    expect(earned(at('night'))).toBeCloseTo(earned(at('day')));
    const average =
      DAY_PHASES.reduce((sum, id) => {
        const { effects, seconds } = DAY_NIGHT[id];
        const bonus = effects.find((e) => e.target === 'gardenIncome');
        return sum + (1 + (bonus?.value ?? 0)) * seconds;
      }, 0) / DAY_LENGTH;
    // One step, so no achievement has added its own bonus yet.
    const step = advance(at('day'), 1, { events: false }).resources.crystalis;
    expect(step / gardenIncome(at('dusk'))).toBeCloseTo(average);
    expect(advanceBy(at('day'), 5, { events: false }).averageLight).toBe(false);
  });
});

test('shade leans away from the sun and moon, and fades as they swap', () => {
  const rise = phaseStart('dawn') + DAY_NIGHT.dawn.seconds / 2;
  const set = phaseStart('dusk') + DAY_NIGHT.dusk.seconds / 2;
  const noon = (rise + set + DAY_LENGTH) / 2;
  expect(shade(rise + 60).lean).toBeGreaterThan(0);
  expect(shade(noon).lean).toBeCloseTo(0);
  expect(shade(noon).cast).toBe(1);
  expect(shade(set - 60).lean).toBeLessThan(0);
  expect(shade(set + 1).cast).toBeLessThan(0.1);
  // Moonlight casts fainter shade.
  expect(shade(phaseStart('night') + 120).cast).toBeCloseTo(0.7);
});

test.each(DAY_PHASES)('dev tools jump to %s', (phase) => {
  const s = gameReducer(garden(100), { type: 'DEV', op: 'time', phase });
  expect(phaseAt(s.clock)).toEqual({ phase, left: DAY_NIGHT[phase].seconds });
});
