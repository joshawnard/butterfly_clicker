import React from 'react';
import { render, screen } from '@testing-library/react';

import INITIAL_GAME_PLOTS from '../items/initialGamePlots';
import userEvent from '@testing-library/user-event';
import ButterflyClicker from '../ButterflyClicker';
import PlotContext from '../contexts/PlotContext';
import GameContext from '../GameContext';
import gameContextFixture from './fixtures/gameContextFixture';
import Plot from '../components/Plot';

const plotsContextMock = {
  GAME_PLOTS: INITIAL_GAME_PLOTS,
  setGamePlots: () => undefined,
};

describe('<Plots />', () => {
  describe('buy plot buttons', () => {
    test('can unlock a plot', async () => {
      render(
        <ButterflyClicker
          initialResources={{ currency: INITIAL_GAME_PLOTS['cabbage'].price }}
        />
      );

      const buyCabbagePlotButton = screen.getByRole('button', {
        name: 'Unlock cabbage plot',
      });

      await userEvent.click(buyCabbagePlotButton);

      expect(
        screen.getByTestId('unlocked-plot-section-cabbage')
      ).toBeInTheDocument();
    });

    test('plots are unlocked incrementally', async () => {
      // Cabbage must be unlocked before fennel
      render(<ButterflyClicker initialResources={{ currency: 100000 }} />);

      const buyCabbagePlotButton = screen.getByRole('button', {
        name: 'Unlock cabbage plot',
      });
      const buyFennelPlotButton = screen.getByRole('button', {
        name: 'Unlock fennel plot',
      });

      expect(buyCabbagePlotButton).not.toBeDisabled();
      expect(buyFennelPlotButton).toBeDisabled();

      await userEvent.click(buyCabbagePlotButton);

      // Buying previous plot unlocks the next
      expect(buyFennelPlotButton).not.toBeDisabled();
    });

    test('can plant seeds to increase plants', async () => {
      render(
        <ButterflyClicker
          initialResources={{ currency: 100000, fertilizer: 10000 }}
        />
      );

      const buyCabbagePlotButton = screen.getByRole('button', {
        name: 'Unlock cabbage plot',
      });

      await userEvent.click(buyCabbagePlotButton);

      const buyCabbageSeedsButton = screen.getByTestId(
        'buy-item-cabbage.seeds'
      );

      await userEvent.click(buyCabbageSeedsButton);
      await userEvent.click(buyCabbageSeedsButton);
      await userEvent.click(buyCabbageSeedsButton);

      const plantCabbageSeedsButton = screen.getByTestId('plant-cabbage-seeds');

      await userEvent.click(plantCabbageSeedsButton);
      await userEvent.click(plantCabbageSeedsButton);
      await userEvent.click(plantCabbageSeedsButton);

      expect(screen.getByText('Plants: 3')).toBeInTheDocument();
      expect(screen.getByText('Caterpillars: 0 / 30')).toBeInTheDocument();
    });

    test('can reach maximum caterpillars', async () => {
      const thisGameContextFixture = {
        ...gameContextFixture,
        UNLOCKS: {
          ...gameContextFixture.UNLOCKS,
          cabbage: true,
        },
      };
      const thisPlotsContextMock = {
        ...plotsContextMock,
        GAME_PLOTS: {
          ...plotsContextMock.GAME_PLOTS,
          cabbage: {
            ...plotsContextMock.GAME_PLOTS.cabbage,
            caterpillars: 50,
            plants: 5,
          },
        },
      };

      render(
        <GameContext.Provider value={thisGameContextFixture}>
          <PlotContext.Provider value={thisPlotsContextMock}>
            <Plot plot={thisPlotsContextMock.GAME_PLOTS.cabbage} />
          </PlotContext.Provider>
        </GameContext.Provider>
      );

      expect(
        screen.getByText('Plant more cabbage to get more caterpillars!')
      ).toBeInTheDocument();
    });
  });
});
