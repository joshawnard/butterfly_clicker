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

  test('buying and selling change your stores, and the stall puffs spores', async () => {
    const { user } = renderGame(withMarket);
    await openTab(user, 'Market');
    await user.click(screen.getByRole('button', { name: 'Buy 10 Water' }));
    expect(screen.getByTestId('market-water')).toHaveTextContent(
      'you have 110'
    );
    expect(screen.getByTestId('stall-puff')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Sell all Clay' }));
    expect(screen.getByTestId('market-clay')).toHaveTextContent('you have 0');
    expect(
      screen.getByRole('button', { name: 'Sell all Clay' })
    ).toBeDisabled();
  });

  test("shows the trader's order, and filling it pays", async () => {
    const { user } = renderGame({
      ...withMarket,
      market: { order: { good: 'clay', amount: 30, reward: 5_000 } },
    });
    expect(screen.getByRole('tab', { name: /Market/ })).toHaveTextContent('📜');
    await openTab(user, 'Market');
    expect(screen.getByTestId('market-order')).toHaveTextContent(
      /Wanted: 🟤 30 Clay for 🍯 5,000/
    );
    await user.click(screen.getByTestId('fill-order'));
    expect(screen.getByTestId('market-clay')).toHaveTextContent('you have 10');
    expect(screen.getByTestId('market-order')).toHaveTextContent(
      'new order in'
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
    const buy = screen.getByRole('button', { name: 'Buy 1 Water' });
    expect(buy).toBeDisabled();
    expect(buy).toHaveAttribute('title', 'No room');
  });

  test('an empty purse stops selling until it refills', async () => {
    const { user } = renderGame({ ...withMarket, market: { purse: 0 } });
    await openTab(user, 'Market');
    expect(screen.getByTestId('market-purse')).toHaveTextContent(
      "Trader's purse: 🍯 0"
    );
    const sell = screen.getByRole('button', { name: 'Sell all Clay' });
    expect(sell).toBeDisabled();
    expect(sell).toHaveAttribute(
      'title',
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
