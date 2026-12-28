import { screen } from '@testing-library/react';

import { PLOTS } from '../game/config';
import { amountOf, clickTimes, openTab, renderGame } from './renderGame';

describe('seeds', () => {
  test('can click to buy', async () => {
    const { user } = renderGame({
      resources: { crystalis: PLOTS.cabbage.unlockCost },
    });

    await user.click(
      screen.getByRole('button', { name: 'Unlock Wild petunia plot' })
    );

    await clickTimes(
      user,
      screen.getByRole('button', { name: 'Gather Nectar' }),
      PLOTS.cabbage.seedCost
    );
    expect(amountOf('crystalis')).toHaveTextContent(
      new RegExp(`^${PLOTS.cabbage.seedCost}$`)
    );

    await user.click(
      screen.getByRole('button', { name: 'Buy Wild petunia seed' })
    );

    expect(screen.getByTestId('plant-cabbage-seeds')).toHaveTextContent(
      'Plant ×1'
    );
  });

  test("cannot buy when you can't afford", async () => {
    const { user } = renderGame({
      resources: { crystalis: PLOTS.cabbage.unlockCost },
    });

    await user.click(
      screen.getByRole('button', { name: 'Unlock Wild petunia plot' })
    );

    expect(amountOf('crystalis')).toHaveTextContent(/^0$/);
    expect(screen.getByTestId('buy-item-cabbage.seeds')).toBeDisabled();
    expect(screen.getByTestId('plant-cabbage-seeds')).not.toHaveTextContent(
      '×'
    );
  });

  test('the plant button asks for a seed first', () => {
    renderGame({ plots: { cabbage: { unlocked: true } } });
    const plant = screen.getByTestId('plant-cabbage-seeds');
    expect(plant).toBeDisabled();
    expect(plant).toHaveAttribute('title', 'Buy a seed first');
  });
});

describe('<Store /> upgrades', () => {
  test('upgrades are grouped by the material they cost', async () => {
    const { user } = renderGame({
      plots: { cabbage: { unlocked: true } },
      upgrades: ['gnomeVillage', 'geodeSifting'],
    });
    await openTab(user, 'Upgrades');
    expect(screen.getByTestId('upgrade-group-crystalis')).toHaveTextContent(
      'Iron Pitchforks'
    );
    expect(screen.getByTestId('upgrade-group-prisms')).toHaveTextContent(
      'Amber Lanterns'
    );
  });

  test('buying an upgrade changes the displayed rate and removes it', async () => {
    const { user } = renderGame({
      resources: { crystalis: 400 },
      plots: { cabbage: { unlocked: true } },
    });
    expect(
      screen.getByRole('button', { name: 'Gather Nectar' })
    ).toHaveTextContent('+1');

    await openTab(user, 'Upgrades');
    expect(screen.getByTestId('upgrade-sturdyGloves')).toHaveClass(
      'affordable'
    );
    await user.click(screen.getByRole('button', { name: 'Buy Sturdy Gloves' }));

    expect(
      screen.getByRole('button', { name: 'Gather Nectar' })
    ).toHaveTextContent('+2');
    expect(
      screen.queryByTestId('upgrade-sturdyGloves')
    ).not.toBeInTheDocument();
  });

  test("upgrades you can't afford are disabled", async () => {
    const { user } = renderGame({ plots: { cabbage: { unlocked: true } } });
    await openTab(user, 'Upgrades');
    expect(screen.getByTestId('buy-upgrade-gnomeVillage')).toBeDisabled();
    expect(screen.getByTestId('upgrade-gnomeVillage')).not.toHaveClass(
      'affordable'
    );
  });
});
