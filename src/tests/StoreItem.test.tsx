import React from 'react';
import { render, screen, within } from '@testing-library/react';

import ButterflyClicker from '../ButterflyClicker';
import userEvent from '@testing-library/user-event';
import INITIAL_GAME_PLOTS from '../items/initialGamePlots';

describe('<Store />', () => {
  test('can click to buy', () => {
    render(
      <ButterflyClicker
        initialResources={{ currency: INITIAL_GAME_PLOTS['cabbage'].price }}
      />
    );

    const buyCabbagePlotButton = screen.getByRole('button', {
      name: 'Unlock cabbage plot',
    });
    userEvent.click(buyCabbagePlotButton);

    const mineCrystalisButton = screen.getByRole('button', {
      name: 'Mine Crystalis',
    });

    const bsArr = [1, 2, 3, 4, 5, 6, 7, 8, 9];

    bsArr.forEach((iter) => {
      userEvent.click(mineCrystalisButton);
    });

    expect(screen.getByText('Crystalis: 9')).toBeInTheDocument();

    const buyCabbageButton = screen.getByTestId('buy-item-cabbage.seeds');

    userEvent.click(buyCabbageButton);

    expect(
      within(screen.getByTestId('inventory-item-cabbage-seeds')).getByText(
        'seeds - 1'
      )
    ).toBeInTheDocument();
  });

  test("cannot buy when you can't afford", () => {
    render(
      <ButterflyClicker
        initialResources={{ currency: INITIAL_GAME_PLOTS['cabbage'].price }}
      />
    );

    const buyCabbagePlotButton = screen.getByRole('button', {
      name: 'Unlock cabbage plot',
    });
    userEvent.click(buyCabbagePlotButton);

    expect(screen.getByText('Crystalis: 0')).toBeInTheDocument();

    const buyCabbageButton = screen.getByTestId('buy-item-cabbage.seeds');

    userEvent.click(buyCabbageButton);

    // TODO: after adding toast notification
    // expect(screen.getByText('Not enough crystalis')).toBeInTheDocument();

    expect(
      within(screen.getByTestId('inventory-item-cabbage-seeds')).getByText(
        'seeds - 0'
      )
    ).toBeInTheDocument();
  });
});
