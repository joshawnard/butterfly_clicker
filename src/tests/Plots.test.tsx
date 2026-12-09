import { act, fireEvent, screen, within } from '@testing-library/react';

import { PLOTS } from '../game/config';
import { clickTimes, renderGame } from './renderGame';

describe('<Plots />', () => {
  describe('buy plot buttons', () => {
    test('can unlock a plot', async () => {
      const { user } = renderGame({
        resources: { crystalis: PLOTS.cabbage.unlockCost },
      });

      await user.click(
        screen.getByRole('button', { name: 'Unlock cabbage plot' })
      );

      expect(
        screen.getByTestId('unlocked-plot-section-cabbage')
      ).toBeInTheDocument();
    });

    test('plots are unlocked incrementally', async () => {
      // Cabbage must be unlocked before fennel
      const { user } = renderGame({ resources: { crystalis: 1000 } });

      const buyCabbagePlotButton = screen.getByRole('button', {
        name: 'Unlock cabbage plot',
      });
      const buyFennelPlotButton = screen.getByRole('button', {
        name: 'Unlock fennel plot',
      });

      expect(buyCabbagePlotButton).not.toBeDisabled();
      expect(buyFennelPlotButton).toBeDisabled();

      await user.click(buyCabbagePlotButton);

      // Buying previous plot unlocks the next
      expect(buyFennelPlotButton).not.toBeDisabled();
    });

    test('can plant seeds to increase plants', async () => {
      const { user } = renderGame({
        resources: { crystalis: 1000, fertilizer: 500 },
      });

      await user.click(
        screen.getByRole('button', { name: 'Unlock cabbage plot' })
      );
      await clickTimes(user, screen.getByTestId('buy-item-cabbage.seeds'), 3);
      await clickTimes(user, screen.getByTestId('plant-cabbage-seeds'), 3);

      expect(screen.getByText('Plants: 3')).toBeInTheDocument();
      expect(screen.getByText('Caterpillars: 0 / 30')).toBeInTheDocument();
    });

    test('can reach maximum caterpillars', () => {
      renderGame({
        plots: { cabbage: { unlocked: true, plants: 5, caterpillars: 50 } },
      });

      expect(
        screen.getByText('Plant more cabbage to get more caterpillars!')
      ).toBeInTheDocument();
    });
  });

  test('the plant button explains when storage is too small', () => {
    renderGame({
      plots: {
        cabbage: { unlocked: true },
        fennel: { unlocked: true },
        milkweed: { unlocked: true },
        cottonwood: { unlocked: true, seeds: 1 },
      },
    });
    expect(screen.getByTestId('plant-cottonwood-seeds')).toHaveTextContent(
      'build more Compost Bins'
    );
  });

  test('releasing butterflies adds them to the Flower Garden', async () => {
    const { user } = renderGame({
      plots: { cabbage: { unlocked: true, butterflies: 20 } },
    });

    const release = screen.getByTestId('move-kaleidoscope-cabbage');
    expect(release).toHaveTextContent('(15) Move to Flower Garden');
    await user.click(release);

    const garden = screen.getByTestId('flower-garden');
    expect(within(garden).getByText('Cabbage White')).toBeInTheDocument();
    expect(garden).toHaveTextContent('Garden income: 2');
    expect(release).toHaveTextContent('(60) Move to Flower Garden');
  });

  test('dry plots show a warning', () => {
    renderGame({
      dry: true,
      plots: { cabbage: { unlocked: true, plants: 1 } },
    });
    expect(screen.getByRole('alert')).toHaveTextContent('plots are dry');
  });
});

describe('game loop', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  test('passive income ticks even while clicking (B2)', async () => {
    renderGame(
      {
        plots: { cabbage: { unlocked: true, kaleidoscopes: 5 } },
        achievements: ['firstRelease'],
      },
      { autoTick: true }
    );
    const mine = screen.getByRole('button', { name: 'Mine Crystalis' });
    for (let i = 0; i < 8; i++) {
      fireEvent.click(mine);
      await act(async () => {
        vi.advanceTimersByTime(250);
      });
    }
    // 2s × 10.2/s ≈ 20 from income, plus 8 clicks of ~1.5
    const text = screen.getByTestId('resource-crystalis').textContent!;
    const amount = Number(/Crystalis: ([\d,]+)/.exec(text)![1]);
    expect(amount).toBeGreaterThanOrEqual(30);
  });

  test('caterpillars grow over time', async () => {
    renderGame(
      {
        resources: { water: 100 },
        plots: { cabbage: { unlocked: true, plants: 2 } },
      },
      { autoTick: true }
    );
    await act(async () => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText(/Caterpillars: [1-9]/)).toBeInTheDocument();
  });
});
