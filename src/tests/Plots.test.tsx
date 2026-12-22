import { act, fireEvent, screen, within } from '@testing-library/react';

import { PLOTS, PLOT_IDS } from '../game/config';
import { amountOf, clickTimes, renderGame } from './renderGame';

describe('<Plots />', () => {
  describe('buy plot buttons', () => {
    test('can unlock a plot', async () => {
      const { user } = renderGame({
        resources: { crystalis: PLOTS.cabbage.unlockCost },
      });

      await user.click(
        screen.getByRole('button', { name: 'Unlock Cabbage plot' })
      );

      expect(
        screen.getByTestId('unlocked-plot-section-cabbage')
      ).toBeInTheDocument();
    });

    test('plots are unlocked incrementally', async () => {
      // Cabbage must be unlocked before clover
      const { user } = renderGame({ resources: { crystalis: 1000 } });

      const buyCabbagePlotButton = screen.getByRole('button', {
        name: 'Unlock Cabbage plot',
      });
      const buyCloverPlotButton = screen.getByRole('button', {
        name: 'Unlock White clover plot',
      });

      expect(buyCabbagePlotButton).not.toBeDisabled();
      expect(buyCloverPlotButton).toBeDisabled();

      await user.click(buyCabbagePlotButton);

      // Buying previous plot unlocks the next
      expect(buyCloverPlotButton).not.toBeDisabled();
    });

    test('can plant seeds to increase plants', async () => {
      // Planting takes fertilizer and water to settle each plant in.
      const { user } = renderGame({
        resources: { crystalis: 1000, fertilizer: 500, water: 500 },
      });

      await user.click(
        screen.getByRole('button', { name: 'Unlock Cabbage plot' })
      );
      await clickTimes(user, screen.getByTestId('buy-item-cabbage.seeds'), 3);
      await clickTimes(user, screen.getByTestId('plant-cabbage-seeds'), 3);

      expect(screen.getByTestId('plants-cabbage')).toHaveTextContent(
        '3 plants'
      );
      expect(screen.getByTestId('hatching-cabbage')).toHaveTextContent(
        /^0\.00\/s$/
      );
      expect(screen.getByTestId('caterpillars-cabbage').children).toHaveLength(
        0
      );
    });

    test('can reach maximum caterpillars', () => {
      renderGame({
        plots: { cabbage: { unlocked: true, plants: 5, caterpillars: 50 } },
      });

      expect(
        screen.getByText('Full: plant more Cabbage for more.')
      ).toBeInTheDocument();
    });
  });

  test('the plant button explains when storage is too small', () => {
    renderGame({
      plots: {
        ...Object.fromEntries(
          PLOT_IDS.slice(0, 11).map((id) => [id, { unlocked: true }])
        ),
        pricklyAsh: { unlocked: true, seeds: 1 },
      },
    });
    expect(screen.getByTestId('plant-pricklyAsh-seeds')).toHaveAttribute(
      'title',
      expect.stringContaining('build more Compost Bins')
    );
  });

  test('releasing butterflies adds them to the Flower Garden', async () => {
    const { user } = renderGame({
      plots: { cabbage: { unlocked: true, butterflies: 20 } },
    });

    const release = screen.getByTestId('move-kaleidoscope-cabbage');
    expect(release).toHaveTextContent(/^Release$/);
    await user.click(release);

    const garden = screen.getByTestId('flower-garden');
    expect(within(garden).getByText('Cabbage White')).toBeInTheDocument();
    expect(garden).toHaveTextContent('Garden income 1');
    expect(garden.querySelector('[data-sprite="cabbage"]')).not.toBeNull();
    // 10 left of the 12 the next group needs: the count, until it's full.
    expect(release).toHaveTextContent(/^10$/);
    // Butterflies fly up out of the button. (jsdom fires no animationend,
    // so their cleanup is checked in the browser.)
    const flight = screen.getByTestId('release-flight-cabbage');
    expect(flight.querySelectorAll('[data-sprite="cabbage"]')).toHaveLength(5);
  });

  test('the garden lists each species by sprite and count, name on hover', () => {
    renderGame({ plots: { cabbage: { unlocked: true, kaleidoscopes: 3 } } });
    const row = screen.getByTestId('garden-species-cabbage');
    expect(row).toHaveTextContent('×3');
    expect(row.title).toMatch(/^Cabbage White: .* Nectar\/s$/);
    expect(within(row).getByText('Cabbage White')).toHaveClass('sr-only');
  });

  test('a big garden adds a background swarm and grows the scene', () => {
    renderGame({
      plots: {
        cabbage: { unlocked: true, kaleidoscopes: 600 },
        clover: { unlocked: true, kaleidoscopes: 400 },
      },
    });
    const garden = screen.getByTestId('flower-garden');
    expect(garden.querySelectorAll('.garden-sky .sprite')).toHaveLength(30);
    const swarm = screen.getByTestId('garden-swarm');
    expect(Number(swarm.dataset.count)).toBeGreaterThan(100);
    const scene = garden.querySelector<HTMLElement>('.garden-scene')!;
    expect(Number(scene.style.getPropertyValue('--fill'))).toBeGreaterThan(0.4);
  });

  test('a small garden has no swarm', () => {
    renderGame({ plots: { cabbage: { unlocked: true, kaleidoscopes: 12 } } });
    expect(screen.queryByTestId('garden-swarm')).toBeNull();
  });

  test('plots show caterpillars in step with how full they are', () => {
    renderGame({
      plots: {
        cabbage: { unlocked: true, plants: 3, caterpillars: 1 },
        clover: { unlocked: true, plants: 20, caterpillars: 200 },
      },
    });
    expect(screen.getByTestId('caterpillars-cabbage').children).toHaveLength(1);
    // A full plot of many plants shows the most there's room for: 8.
    const full = screen.getByTestId('caterpillars-clover');
    expect(full.children).toHaveLength(8);
    const sizes = new Set(
      [...full.children].map((c) => c.getAttribute('data-instar'))
    );
    expect(sizes.size).toBe(3);
    // No chrysalises yet, so nothing emerging.
    expect(screen.getByTestId('hatching-clover')).toHaveTextContent(
      /^0\.00\/s$/
    );
    expect(screen.queryByTestId('chrysalises-clover')).toBeNull();
  });

  test('chrysalises hang on the plot, and a ready one can be clicked open', async () => {
    const { user } = renderGame({
      plots: {
        cabbage: {
          unlocked: true,
          plants: 3,
          caterpillars: 10,
          chrysalises: 40,
          readyIn: 0,
        },
      },
    });
    expect(screen.getByTestId('hatching-cabbage')).toHaveTextContent(
      /^2\.00\/s$/
    );
    expect(screen.getByTestId('garden-hatching')).toHaveTextContent(
      'Hatching 2.00 🦋/s'
    );
    // Four drawn, the ready one at the right end...
    const row = screen.getByTestId('chrysalises-cabbage');
    expect(row.querySelectorAll('svg')).toHaveLength(4);
    expect(row.lastElementChild).toBe(
      screen.getByTestId('chrysalis-ready-cabbage')
    );
    await user.click(
      screen.getByRole('button', {
        name: 'Open a ready Cabbage White chrysalis',
      })
    );
    // ...and opening it takes exactly that one off.
    expect(row.querySelectorAll('svg')).toHaveLength(3);
    expect(screen.queryByTestId('chrysalis-ready-cabbage')).toBeNull();
    expect(screen.getByTestId('hatching-cabbage')).toHaveTextContent(
      /^2\.00\/s$/
    );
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
    const mine = screen.getByRole('button', { name: 'Gather Nectar' });
    for (let i = 0; i < 8; i++) {
      fireEvent.click(mine);
      await act(async () => {
        vi.advanceTimersByTime(250);
      });
    }
    // 2s × 5.1/s ≈ 10 from income, plus 8 clicks of ~1.25
    const amount = Number(amountOf('crystalis').textContent!.replace(/,/g, ''));
    expect(amount).toBeGreaterThanOrEqual(18);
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
    expect(
      screen.getByTestId('caterpillars-cabbage').children.length
    ).toBeGreaterThan(0);
  });
});

describe('plot water use', () => {
  test('each card shows what its plants drink', () => {
    renderGame({
      plots: {
        cabbage: { unlocked: true, plants: 5 },
        clover: { unlocked: true, plants: 0 },
      },
    });
    expect(screen.getByTestId('plot-water-cabbage')).toHaveTextContent(
      '💧 0.4/s (0.08 each)'
    );
    // Rarer plants drink more, even before any are planted.
    expect(screen.getByTestId('plot-water-clover')).toHaveTextContent(
      '💧 0/s (0.09 each)'
    );
  });
});
