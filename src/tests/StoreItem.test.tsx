import { screen, within } from '@testing-library/react';

import { PLOTS } from '../game/config';
import { clickTimes, renderGame } from './renderGame';

describe('<Store />', () => {
  test('can click to buy', async () => {
    const { user } = renderGame({
      resources: { crystalis: PLOTS.cabbage.unlockCost },
    });

    await user.click(
      screen.getByRole('button', { name: 'Unlock cabbage plot' })
    );

    await clickTimes(
      user,
      screen.getByRole('button', { name: 'Mine Crystalis' }),
      PLOTS.cabbage.seedCost
    );
    expect(
      screen.getByText(`Crystalis: ${PLOTS.cabbage.seedCost}`)
    ).toBeInTheDocument();

    await user.click(screen.getByTestId('buy-item-cabbage.seeds'));

    expect(
      within(screen.getByTestId('inventory-item-cabbage-seeds')).getByText(
        'seeds - 1'
      )
    ).toBeInTheDocument();
  });

  test("cannot buy when you can't afford", async () => {
    const { user } = renderGame({
      resources: { crystalis: PLOTS.cabbage.unlockCost },
    });

    await user.click(
      screen.getByRole('button', { name: 'Unlock cabbage plot' })
    );

    expect(screen.getByText('Crystalis: 0')).toBeInTheDocument();
    expect(screen.getByTestId('buy-item-cabbage.seeds')).toBeDisabled();
    expect(
      within(screen.getByTestId('inventory-item-cabbage-seeds')).getByText(
        'seeds - 0'
      )
    ).toBeInTheDocument();
  });

  test('upgrades are grouped by the material they cost', () => {
    renderGame({
      plots: { cabbage: { unlocked: true } },
      upgrades: ['gnomeVillage', 'geodeSifting'],
    });
    expect(screen.getByTestId('upgrade-group-crystalis')).toHaveTextContent(
      'Iron Pickaxes'
    );
    expect(screen.getByTestId('upgrade-group-prisms')).toHaveTextContent(
      'Prism Lanterns'
    );
  });

  test('buying an upgrade changes the displayed rate and removes it', async () => {
    const { user } = renderGame({
      resources: { crystalis: 100 },
      plots: { cabbage: { unlocked: true } },
    });
    expect(
      screen.getByText(/Each click mines 1 Crystalis/)
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Buy Sturdy Gloves' }));

    expect(
      screen.getByText(/Each click mines 2 Crystalis/)
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId('upgrade-sturdyGloves')
    ).not.toBeInTheDocument();
  });

  test("upgrades you can't afford are disabled", () => {
    renderGame({ plots: { cabbage: { unlocked: true } } });
    expect(screen.getByTestId('buy-upgrade-gnomeVillage')).toBeDisabled();
  });
});
