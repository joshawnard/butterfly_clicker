import React from 'react';
import { act, render, screen } from '@testing-library/react';

import Visitors from '../components/Visitors';
import { GameContext, GameContextValue } from '../useGame';
import { GameState, createInitialState } from '../game/state';
import { openTab, renderGame } from './renderGame';

describe('sprites around the game', () => {
  test('bought blends are planted in the Flower Garden', () => {
    renderGame({ upgrades: ['blend.1', 'blend.2', 'blend.25'] });
    expect(screen.getByTestId('garden-flowers')).toHaveAttribute(
      'data-flowers',
      '2'
    );
  });

  test('the village shows what is built and who works there', async () => {
    const { user } = renderGame({
      upgrades: ['gnomeVillage'],
      population: 9,
      jobs: { forager: 7 },
      buildings: { gnomeHut: 10, springWell: 30 },
    });
    await openTab(user, 'Village');
    const scene = screen.getByTestId('village-scene');
    expect(scene.querySelectorAll('[data-building=gnomeHut]')).toHaveLength(8);
    expect(scene.querySelectorAll('[data-building=springWell]')).toHaveLength(
      8
    );
    expect(scene.querySelectorAll('[data-gnome^=forager]')).toHaveLength(4);
    expect(scene.querySelectorAll('[data-gnome^=idle]')).toHaveLength(2);
  });

  test('a building hops up each time you build one', async () => {
    const { user } = renderGame({
      upgrades: ['gnomeVillage'],
      resources: { crystalis: 1e6 },
      buildings: { leafTent: 2 },
    });
    await openTab(user, 'Village');
    const scene = screen.getByTestId('village-scene');
    expect(scene.querySelector('.village-new')).toBeNull();
    const build = screen.getByRole('button', { name: 'Build Leaf Tent' });
    await user.click(build);
    expect(scene.querySelectorAll('[data-building=leafTent]')).toHaveLength(3);
    const third = scene.querySelector('.village-new');
    expect(third).toHaveAttribute('data-building', 'leafTent');
    // The fourth isn't drawn, but building it still shows.
    await user.click(build);
    expect(scene.querySelectorAll('.village-new')).toHaveLength(1);
    expect(scene.querySelector('.village-new')).not.toBe(third);
  });

  test('a fairy stays over a plot while she blesses it', () => {
    renderGame({
      plots: {
        cabbage: { unlocked: true, plants: 5 },
        clover: { unlocked: true, plants: 5 },
      },
      events: { active: [{ id: 'fairyDust', remaining: 90, plot: 'cabbage' }] },
    });
    expect(screen.getByTestId('fairy-cabbage')).toBeInTheDocument();
    expect(screen.queryByTestId('fairy-clover')).toBeNull();
    // Pointing at her, or focusing her, says what she's doing.
    expect(screen.getByTestId('fairy-cabbage')).toHaveAccessibleDescription(
      /Fairy dust · 1m 30s left.*hatches butterflies 3 times as fast/
    );
  });

  test('an event sends its visitor through the garden for a while', () => {
    vi.useFakeTimers();
    const start = createInitialState(1);
    const at = (cooldowns: GameState['events']['cooldowns']) => (
      <GameContext.Provider
        value={
          {
            state: { ...start, events: { ...start.events, cooldowns } },
          } as GameContextValue
        }
      >
        <Visitors />
      </GameContext.Provider>
    );
    // Cooldowns already running when the game loads don't replay.
    const { rerender } = render(at({ magpie: 200 }));
    expect(screen.queryByTestId('visitor-magpie')).toBeNull();
    rerender(at({ magpie: 199, waspRaid: 1200 }));
    expect(screen.getByTestId('visitor-waspRaid')).toBeInTheDocument();
    expect(screen.queryByTestId('visitor-magpie')).toBeNull();
    rerender(at({ magpie: 198, waspRaid: 1199 }));
    act(() => vi.advanceTimersByTime(8000));
    expect(screen.queryByTestId('visitor-waspRaid')).toBeNull();
    vi.useRealTimers();
  });

  test('a visiting fairy carries the news of what she did', () => {
    const start = createInitialState(1);
    const at = (state: GameState) => (
      <GameContext.Provider value={{ state } as GameContextValue}>
        <Visitors />
      </GameContext.Provider>
    );
    const { rerender } = render(at(start));
    rerender(
      at({
        ...start,
        log: [
          {
            id: 1,
            kind: 'event',
            text: '🧚 A fairy blessed the Wild petunia.',
          },
        ],
        events: { ...start.events, cooldowns: { fairyGift: 600 } },
      })
    );
    expect(screen.getByTestId('visitor-fairyGift')).toHaveTextContent(
      /^A fairy blessed the Wild petunia\.$/
    );
  });
});
