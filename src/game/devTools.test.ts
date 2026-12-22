import { EVENT_IDS, PLOT_IDS, SIGHTING_OUTCOMES } from './config';
import { gameReducer } from './reducer';
import { availableUpgrades, releaseCost } from './selectors';
import { GameState, createInitialState } from './state';

const garden = (): GameState => {
  const state = createInitialState(7);
  for (const id of ['cabbage', 'clover'] as const) {
    state.plots[id] = {
      ...state.plots[id],
      unlocked: true,
      plants: 20,
      caterpillars: 50,
      kaleidoscopes: 2,
    };
  }
  state.population = 5;
  state.jobs = { ...state.jobs, waterCarrier: 5 };
  state.upgrades = ['gnomeVillage', 'riverbankDigging', 'tradingPost'];
  return state;
};

describe('dev tools', () => {
  test.each(EVENT_IDS)('%s fires on demand, again and again', (event) => {
    const before = garden();
    const copy = structuredClone(before);
    let state = before;
    for (let i = 1; i <= 3; i++) {
      state = gameReducer(state, { type: 'DEV', op: 'event', event });
      expect(state.stats.eventsSeen).toBe(i);
      expect(state.events.cooldowns[event]).toBeGreaterThan(0);
      expect(
        state.events.active.filter((e) => e.id === event).length
      ).toBeLessThanOrEqual(1);
    }
    // The state it was given is left alone.
    expect(before).toEqual(copy);
  });

  test('an event with nothing to act on does nothing', () => {
    const state = createInitialState(7);
    expect(
      gameReducer(state, { type: 'DEV', op: 'event', event: 'fairyDust' })
    ).toEqual(state);
  });

  test('a fairy goes to the plot you choose', () => {
    const state = gameReducer(garden(), {
      type: 'DEV',
      op: 'event',
      event: 'fairyBloom',
      plot: 'clover',
    });
    expect(state.events.active).toMatchObject([
      { id: 'fairyBloom', plot: 'clover' },
    ]);
  });

  test.each(SIGHTING_OUTCOMES)('a sighting can be a sure $label', ({ id }) => {
    const shown = gameReducer(garden(), {
      type: 'DEV',
      op: 'sighting',
      outcome: id,
    });
    expect(shown.sighting.active).not.toBeNull();
    const clicked = gameReducer(shown, { type: 'CLICK_SIGHTING' });
    expect(clicked.sighting.active).toBeNull();
    expect(clicked.buffs.map((b) => b.id)).toEqual(
      id === 'luckyFind' ? [] : [id]
    );
    const calm = gameReducer(clicked, { type: 'DEV', op: 'calm' });
    expect(calm.buffs).toEqual([]);
  });

  test('jumping ahead', () => {
    let state = garden();
    state = gameReducer(state, { type: 'DEV', op: 'plot' });
    expect(state.plots[PLOT_IDS[2]].unlocked).toBe(true);
    state = gameReducer(state, { type: 'DEV', op: 'plants', count: 10 });
    expect(state.plots.cabbage.plants).toBe(30);
    state = gameReducer(state, { type: 'DEV', op: 'butterflies' });
    expect(state.plots.clover.butterflies).toBe(releaseCost(state, 'clover'));
    state = gameReducer(state, { type: 'DEV', op: 'chrysalises' });
    expect(state.plots.cabbage).toMatchObject({ chrysalises: 1, readyIn: 0 });
    const offered = availableUpgrades(state);
    state = gameReducer(state, { type: 'DEV', op: 'upgrades' });
    expect(state.upgrades).toEqual(expect.arrayContaining(offered));
    state = gameReducer(state, { type: 'DEV', op: 'order' });
    expect(state.market.order).not.toBeNull();
  });
});
