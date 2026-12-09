import React from 'react';
import { render, screen, within } from '@testing-library/react';

import ButterflyClicker from '../ButterflyClicker';
import userEvent from '@testing-library/user-event';
import INITIAL_GAME_PLOTS from '../items/initialGamePlots';

describe('<Store />', () => {
  test('can click to buy', async () => {
    render(
      <ButterflyClicker
        initialResources={{ currency: INITIAL_GAME_PLOTS['cabbage'].price }}
      />
    );

    const buyCabbagePlotButton = screen.getByRole('button', {
      name: 'Unlock cabbage plot',
    });
    await userEvent.click(buyCabbagePlotButton);

    const mineCrystalisButton = screen.getByRole('button', {
      name: 'Mine Crystalis',
    });

    for (let i = 0; i < 9; i++) {
      await userEvent.click(mineCrystalisButton);
    }

    expect(screen.getByText('Crystalis: 9')).toBeInTheDocument();

    const buyCabbageButton = screen.getByTestId('buy-item-cabbage.seeds');

    await userEvent.click(buyCabbageButton);

    expect(
      within(screen.getByTestId('inventory-item-cabbage-seeds')).getByText(
        'seeds - 1'
      )
    ).toBeInTheDocument();
  });

  test("cannot buy when you can't afford", async () => {
    render(
      <ButterflyClicker
        initialResources={{ currency: INITIAL_GAME_PLOTS['cabbage'].price }}
      />
    );

    const buyCabbagePlotButton = screen.getByRole('button', {
      name: 'Unlock cabbage plot',
    });
    await userEvent.click(buyCabbagePlotButton);

    expect(screen.getByText('Crystalis: 0')).toBeInTheDocument();

    const buyCabbageButton = screen.getByTestId('buy-item-cabbage.seeds');

    await userEvent.click(buyCabbageButton);

    // TODO: after adding toast notification
    // expect(screen.getByText('Not enough crystalis')).toBeInTheDocument();

    expect(
      within(screen.getByTestId('inventory-item-cabbage-seeds')).getByText(
        'seeds - 0'
      )
    ).toBeInTheDocument();
  });
});
