import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ButterflyClicker from '../ButterflyClicker';
import { DeepPartial, GameState } from '../game/state';

/**
 * Renders the game from a fresh state plus overrides. The game loop is off by
 * default so tests control time; pass autoTick to test the loop itself. Plots
 * are cards unless a test asks for the Wild meadow, which has its own tests.
 */
export const renderGame = (
  initialState: DeepPartial<GameState> = {},
  options: { autoTick?: boolean; persist?: boolean } = {}
) => {
  const user = userEvent.setup(
    options.autoTick
      ? { advanceTimers: (ms: number) => vi.advanceTimersByTime(ms) }
      : {}
  );
  const utils = render(
    <ButterflyClicker
      initialState={{
        ...initialState,
        settings: { gardenLook: 'cards', ...initialState.settings },
      }}
      autoTick={options.autoTick ?? false}
      persist={options.persist ?? false}
    />
  );
  return { user, ...utils };
};

/** Clicks a button `times` times. */
export const clickTimes = async (
  user: ReturnType<typeof userEvent.setup>,
  element: HTMLElement,
  times: number
) => {
  for (let i = 0; i < times; i++) await user.click(element);
};

/** The big number on a resource card in the Gather panel. */
export const amountOf = (id: string) => screen.getByTestId(`amount-${id}`);

/** Switches to one of the main tabs (Garden, Village, Upgrades, …). */
export const openTab = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string
) => {
  await user.click(screen.getByRole('tab', { name: new RegExp(name) }));
};
