import { screen, within } from '@testing-library/react';

import { openTab, renderGame } from './renderGame';

describe('<Buildings />', () => {
  test('storage appears once a plot is unlocked', async () => {
    const { user } = renderGame({ plots: { cabbage: { unlocked: true } } });
    await openTab(user, 'Village');
    const panel = screen.getByTestId('buildings');
    expect(within(panel).getByText('Storage')).toBeInTheDocument();
    expect(within(panel).queryByText('Housing')).not.toBeInTheDocument();
  });

  test('building storage raises the cap and the next price', async () => {
    const { user } = renderGame({
      resources: { crystalis: 1000, water: 100 },
      plots: { cabbage: { unlocked: true } },
    });
    await openTab(user, 'Village');
    const row = screen.getByTestId('building-waterTrough');
    expect(row).toHaveTextContent('×0');

    await user.click(
      screen.getByRole('button', { name: 'Build Water Trough' })
    );

    expect(row).toHaveTextContent('×1');
    expect(row).toHaveTextContent('🔮 173');
    expect(screen.getByTestId('resource-water')).toHaveTextContent('/ 750');
  });

  test('Crystal Lenses boost garden income', async () => {
    const { user } = renderGame({
      resources: { crystalis: 1000 },
      plots: { cabbage: { unlocked: true, kaleidoscopes: 50 } },
    });
    await openTab(user, 'Village');
    const before = screen.getByTitle('Garden income').textContent;
    await user.click(
      screen.getByRole('button', { name: 'Build Crystal Lens' })
    );
    expect(screen.getByTestId('building-crystalVault')).toHaveTextContent('×1');
    expect(screen.getByTitle('Garden income').textContent).not.toBe(before);
  });

  test('unaffordable buildings are disabled and show the short resource', async () => {
    const { user } = renderGame({
      resources: { crystalis: 1000, fertilizer: 0 },
      plots: { cabbage: { unlocked: true } },
    });
    await openTab(user, 'Village');
    expect(
      screen.getByRole('button', { name: 'Build Compost Bin' })
    ).toBeDisabled();
  });

  test('workshops appear after their discovery upgrade', async () => {
    const { user } = renderGame({
      plots: { cabbage: { unlocked: true } },
      upgrades: ['gnomeVillage', 'wormFarming'],
    });
    await openTab(user, 'Village');
    expect(screen.getByTestId('building-pottingShed')).toBeInTheDocument();
    expect(
      screen.queryByTestId('building-gemWorkshop')
    ).not.toBeInTheDocument();
  });
});

describe('<MaterialsPanel />', () => {
  test('hidden until something is discovered', () => {
    renderGame({ upgrades: ['gnomeVillage'] });
    expect(screen.queryByTestId('materials')).not.toBeInTheDocument();
  });

  test('lists discovered raw and refined goods', () => {
    renderGame({
      upgrades: ['gnomeVillage', 'riverbankDigging'],
      resources: { clay: 12, clayPots: 3 },
    });
    expect(screen.getByTestId('material-clay')).toHaveTextContent('Clay (raw)');
    expect(screen.getByTestId('material-clay')).toHaveTextContent('12 / 200');
    expect(screen.getByTestId('material-clayPots')).toHaveTextContent(
      '3 / 100'
    );
    expect(screen.queryByTestId('material-geodes')).not.toBeInTheDocument();
  });
});
