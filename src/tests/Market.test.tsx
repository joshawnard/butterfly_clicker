import { screen, within } from '@testing-library/react';

import { PLOT_IDS } from '../game/config';
import { openTab, renderGame } from './renderGame';

const plots = Object.fromEntries(
  PLOT_IDS.slice(0, 6).map((id) => [id, { unlocked: true }])
);

const withMarket = {
  plots,
  upgrades: [
    'gnomeVillage' as const,
    'riverbankDigging' as const,
    'tradingPost' as const,
  ],
  resources: { crystalis: 1e7, water: 100, clay: 40 },
};

describe('<Market />', () => {
  test('gets its own tab once the Trading Post is built', () => {
    renderGame({ ...withMarket, upgrades: ['gnomeVillage'] });
    expect(screen.queryByRole('tab', { name: /Market/ })).toBeNull();
  });

  test('the Market tab flags a good deal', () => {
    renderGame({ ...withMarket, market: { drift: { clay: 0.75 } } });
    expect(screen.getByRole('tab', { name: /Market/ })).toHaveTextContent('🔥');
  });

  test('shows the stall, the goods and when prices change', async () => {
    const { user } = renderGame(withMarket);
    await openTab(user, 'Market');
    const market = screen.getByTestId('market');
    expect(
      within(market).getByText('The Toadstool Market')
    ).toBeInTheDocument();
    expect(screen.getByTestId('market-stall')).toBeInTheDocument();
    expect(screen.getByTestId('market-water')).toBeInTheDocument();
    expect(screen.queryByTestId('market-prisms')).toBeNull();
    expect(screen.getByTestId('market-shift')).toHaveTextContent('10m 0s');
  });

  test('pick a good, choose how many, and see what it comes to', async () => {
    const { user } = renderGame(withMarket);
    await openTab(user, 'Market');
    await user.click(screen.getByTestId('market-water'));
    const amount = screen.getByLabelText('How many?');
    await user.clear(amount);
    expect(screen.getByTestId('market-trade')).toBeDisabled();
    await user.type(amount, '10');
    expect(screen.getByTestId('market-sum')).toHaveTextContent('100 → 110');
    await user.click(screen.getByRole('button', { name: 'Buy 10 Water' }));
    expect(screen.getByTestId('market-water')).toHaveTextContent(
      'you have 110'
    );
    expect(screen.getByTestId('stall-puff')).toBeInTheDocument();
  });

  test("the store's bar shows what a trade would add or take", async () => {
    const { user } = renderGame(withMarket);
    await openTab(user, 'Market');
    await user.click(screen.getByTestId('market-clay'));
    const widths = () =>
      [...screen.getByTestId('store-bar').children].map((el) =>
        parseFloat((el as HTMLElement).style.width)
      );
    const full = () => widths()[0] + widths()[1];
    await user.click(screen.getByRole('button', { name: 'Sell' }));
    await user.click(screen.getByRole('button', { name: 'Max' }));
    const had = full();
    expect(had).toBeGreaterThan(0);
    expect(widths()[0]).toBe(0);
    await user.click(screen.getByRole('button', { name: 'Buy' }));
    await user.click(screen.getByRole('button', { name: 'Max' }));
    expect(widths()[0]).toBeCloseTo(had);
    expect(full()).toBeGreaterThan(had);
  });

  test('selling all of something, from the same counter', async () => {
    const { user } = renderGame(withMarket);
    await openTab(user, 'Market');
    await user.click(screen.getByTestId('market-clay'));
    await user.click(screen.getByRole('button', { name: 'Sell' }));
    await user.click(screen.getByRole('button', { name: 'Max' }));
    expect(screen.getByTestId('market-limit')).toHaveTextContent(
      'Up to 40: all you have'
    );
    await user.click(screen.getByRole('button', { name: 'Sell 40 Clay' }));
    expect(screen.getByTestId('market-clay')).toHaveTextContent('you have 0');
    expect(screen.getByTestId('market-trade')).toBeDisabled();
    expect(screen.getByTestId('market-limit')).toHaveTextContent(
      'You have none to sell.'
    );
  });

  test('never offers more than you can trade', async () => {
    const { user } = renderGame(withMarket);
    await openTab(user, 'Market');
    await user.click(screen.getByTestId('market-clay'));
    await user.click(screen.getByRole('button', { name: 'Sell' }));
    const amount = screen.getByLabelText('How many?');
    await user.clear(amount);
    await user.type(amount, '999');
    expect(screen.getByTestId('market-trade')).toHaveTextContent(
      'Sell 40 Clay'
    );
  });

  test('opens on what you are shortest of', async () => {
    const { user } = renderGame({
      ...withMarket,
      resources: {
        crystalis: 1e7,
        water: 400,
        fertilizer: 400,
        mushrooms: 150,
        geodes: 50,
        wormCastings: 50,
        clay: 1,
      },
    });
    await openTab(user, 'Market');
    expect(screen.getByTestId('market-clay')).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  test("shows the trader's order, and filling it pays", async () => {
    const { user } = renderGame({
      ...withMarket,
      market: { order: { good: 'clay', amount: 30, reward: 5_000 } },
    });
    expect(screen.getByRole('tab', { name: /Market/ })).toHaveTextContent('📜');
    await openTab(user, 'Market');
    expect(screen.getByTestId('market-order')).toHaveTextContent(
      /bring me 🟤 30 Clay\? I'll pay 🍯 5,000/
    );
    await user.click(screen.getByTestId('fill-order'));
    expect(screen.getByTestId('market-clay')).toHaveTextContent('you have 10');
    expect(screen.getByTestId('market-order')).toHaveTextContent(
      'new order in'
    );
  });

  test('an order you cannot fill says how many you are short', async () => {
    const { user } = renderGame({
      ...withMarket,
      market: { order: { good: 'clay', amount: 55, reward: 5_000 } },
    });
    await openTab(user, 'Market');
    expect(screen.getByTestId('fill-order')).toBeDisabled();
    expect(screen.getByTestId('market-order')).toHaveTextContent(
      'You have 40, 15 short'
    );
  });

  test('marks the best deal and says why a purchase is blocked', async () => {
    const { user } = renderGame({
      ...withMarket,
      resources: { crystalis: 1e7, water: 500, clay: 40 },
      market: { drift: { clay: 0.75 } },
    });
    await openTab(user, 'Market');
    expect(screen.getByTestId('market-clay')).toHaveTextContent('🔥');
    expect(screen.getByTestId('market-clay')).toHaveTextContent('−25%');
    await user.click(screen.getByTestId('market-water'));
    expect(screen.getByTestId('market-trade')).toBeDisabled();
    expect(screen.getByTestId('market-limit')).toHaveTextContent(
      'Your store is full.'
    );
  });

  test('an empty purse stops selling until it refills', async () => {
    const { user } = renderGame({ ...withMarket, market: { purse: 0 } });
    await openTab(user, 'Market');
    await user.click(screen.getByTestId('market-clay'));
    await user.click(screen.getByRole('button', { name: 'Sell' }));
    expect(screen.getByTestId('market-purse')).toHaveTextContent('Purse: 🍯 0');
    expect(screen.getByTestId('market-trade')).toBeDisabled();
    expect(screen.getByTestId('market-limit')).toHaveTextContent(
      'The trader is out of Nectar for now'
    );
  });

  test('event notes explain moved prices', async () => {
    const { user } = renderGame({
      ...withMarket,
      events: { active: [{ id: 'rainstorm', remaining: 60 }] },
    });
    await openTab(user, 'Market');
    expect(screen.getByTestId('market')).toHaveTextContent(
      'Rainstorm: Water is half price'
    );
  });
});
