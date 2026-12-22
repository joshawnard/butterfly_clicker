import { DAY_NIGHT, EVENTS, deityEvent } from './config';
import { phaseStart } from './daynight';
import { DEITY_IDS, DeityId } from './deities';
import { applyEvent, eligibleEvents, windfall } from './events';
import { gameReducer } from './reducer';
import { modified, resourceCap } from './selectors';
import { GameState, makeState } from './state';

const following = (deity: DeityId | null): GameState =>
  makeState({
    upgrades: ['gnomeVillage', 'shrine'],
    plots: { cabbage: { unlocked: true, plants: 10 } },
    resources: { crystalis: 1e30 },
    devotion: { deity },
  });

const brings = (s: GameState) =>
  eligibleEvents(s).filter((id) => EVENTS[id].deity);

describe("a deity's own event", () => {
  test.each(DEITY_IDS)('%s brings theirs, and nobody else does', (deity) => {
    expect(brings(following(deity))).toEqual([deityEvent(deity)]);
    expect(brings(following(null))).toEqual([]);
  });

  test('Aurelia sleeps at night; Sporrick is likelier to turn up', () => {
    const night = { clock: phaseStart('night') };
    expect(brings({ ...following('sun'), ...night })).toEqual([]);
    expect(brings({ ...following('fungi'), ...night })).toHaveLength(1);
    expect(DAY_NIGHT.night.events?.midnightFeast).toBeGreaterThan(1);
  });

  test('Golden Noon doubles garden income for a minute', () => {
    const s = following('sun');
    const before = modified(s, 'gardenIncome', 1);
    applyEvent(s, 'goldenNoon');
    expect(modified(s, 'gardenIncome', 1)).toBeCloseTo(before * 2);
    expect(s.events.active).toEqual([{ id: 'goldenNoon', remaining: 60 }]);
  });

  test('Rising Spring fills the water store and halves thirst', () => {
    const s = following('water');
    const before = modified(s, 'plantWaterUse', 1);
    applyEvent(s, 'risingSpring');
    expect(s.resources.water).toBe(resourceCap(s, 'water'));
    expect(modified(s, 'plantWaterUse', 1)).toBeCloseTo(before / 2);
  });

  test('Turning Soil brings fertilizer and twice the caterpillars', () => {
    const s = following('earth');
    const before = modified(s, 'caterpillarSpawn', 1);
    const expected = Math.min(
      resourceCap(s, 'fertilizer'),
      windfall(s, 'fertilizer') * 2
    );
    applyEvent(s, 'turningSoil');
    expect(s.resources.fertilizer).toBe(expected);
    expect(modified(s, 'caterpillarSpawn', 1)).toBeCloseTo(before * 2);
  });

  test('Midnight Feast brings mushrooms and quicker gnomes', () => {
    const s = following('fungi');
    const before = modified(s, 'job.waterCarrier', 1);
    const foragers = modified(s, 'job.forager', 1);
    const had = s.resources.mushrooms;
    applyEvent(s, 'midnightFeast');
    expect(s.resources.mushrooms).toBeGreaterThan(had);
    expect(modified(s, 'job.waterCarrier', 1)).toBeCloseTo(before * 1.5);
    // Or you'd cut back on them, and run short when it ends.
    expect(modified(s, 'job.forager', 1)).toBe(foragers);
  });

  test('renouncing ends it', () => {
    const s = following('sun');
    applyEvent(s, 'goldenNoon');
    applyEvent(s, 'festival');
    const after = gameReducer(s, { type: 'RENOUNCE_DEITY' });
    expect(after.devotion.deity).toBeNull();
    expect(after.events.active.map((e) => e.id)).toEqual(['festival']);
  });

  test('the dev tools can follow any deity, shrine or not', () => {
    const s = makeState({});
    const sun = gameReducer(s, { type: 'DEV', op: 'deity', deity: 'sun' });
    expect(sun.devotion.deity).toBe('sun');
    expect(sun.upgrades).toContain('shrine');
    const water = gameReducer(sun, {
      type: 'DEV',
      op: 'deity',
      deity: 'water',
    });
    expect(water.devotion.deity).toBe('water');
  });
});
