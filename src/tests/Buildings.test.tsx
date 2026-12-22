import { screen, within } from '@testing-library/react';

import { availableUpgrades } from '../game/selectors';
import { makeState } from '../game/state';
import { openTab, renderGame } from './renderGame';

describe('<Buildings />', () => {
  test('storage appears once a plot is unlocked', async () => {
    const { user } = renderGame({ plots: { cabbage: { unlocked: true } } });
    await openTab(user, 'Village');
    const panel = screen.getByTestId('buildings');
    expect(within(panel).getByText('Storage')).toBeInTheDocument();
    expect(within(panel).queryByText('Housing')).not.toBeInTheDocument();
  });

  test('building storage raises the cap at a fixed price', async () => {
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
    expect(row).toHaveTextContent('🍯 150');
    expect(screen.getByTestId('resource-water')).toHaveTextContent('/ 1,000');
  });

  test('×10 and Max build storage in bulk', async () => {
    const { user } = renderGame({
      resources: { crystalis: 100_000, water: 1_000 },
      plots: { cabbage: { unlocked: true } },
    });
    await openTab(user, 'Village');
    const row = screen.getByTestId('building-waterTrough');
    await user.click(
      screen.getByRole('button', { name: 'Build 10 Water Trough' })
    );
    expect(row).toHaveTextContent('×10');
    await user.click(
      screen.getByRole('button', {
        name: 'Build as many Water Trough as you can afford',
      })
    );
    expect(row).toHaveTextContent('×10');
    // Housing has no bulk buttons: its price climbs.
    expect(
      screen.queryByRole('button', { name: 'Build 10 Leaf Tent' })
    ).not.toBeInTheDocument();
  });

  test('Nectar Feeders boost garden income', async () => {
    const { user } = renderGame({
      resources: { crystalis: 1000 },
      plots: { cabbage: { unlocked: true, kaleidoscopes: 50 } },
    });
    await openTab(user, 'Village');
    const before = screen.getByTestId('rate-crystalis').textContent;
    await user.click(
      screen.getByRole('button', { name: 'Build Nectar Feeder' })
    );
    expect(screen.getByTestId('building-crystalVault')).toHaveTextContent('×1');
    expect(screen.getByTestId('rate-crystalis').textContent).not.toBe(before);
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

  test('a workshop appears once its craft upgrade is bought', async () => {
    const { user } = renderGame({
      plots: { cabbage: { unlocked: true } },
      upgrades: ['gnomeVillage', 'wormFarming'],
      resources: { crystalis: 2000, wormCastings: 10 },
    });
    await openTab(user, 'Village');
    expect(
      screen.queryByTestId('building-pottingShed')
    ).not.toBeInTheDocument();

    await openTab(user, 'Upgrades');
    await user.click(screen.getByRole('button', { name: 'Buy Soil Mixing' }));
    await openTab(user, 'Village');
    expect(screen.getByTestId('building-pottingShed')).toBeInTheDocument();
    expect(
      screen.queryByTestId('building-gemWorkshop')
    ).not.toBeInTheDocument();
  });
});

describe('owned upgrades', () => {
  test('the Upgrades tab lists everything bought so far', async () => {
    const { user } = renderGame({
      plots: { cabbage: { unlocked: true } },
      upgrades: ['gnomeVillage', 'sturdyGloves', 'cabbage.hostPatch'],
    });
    await openTab(user, 'Upgrades');
    const owned = screen.getByTestId('owned-upgrades');
    expect(owned).toHaveTextContent('Owned upgrades (3)');
    expect(within(owned).getByTestId('owned-gnomeVillage')).toHaveTextContent(
      'Gnome Village'
    );
    expect(
      within(owned).getByRole('heading', { name: /Species upgrades/ })
    ).toBeInTheDocument();
    expect(
      within(owned).queryByRole('button', { name: /Buy/ })
    ).not.toBeInTheDocument();
  });

  test('the Upgrades tab stays when there is nothing left to buy', async () => {
    // Every upgrade that a garden with one plot can have.
    let state = makeState({ plots: { cabbage: { unlocked: true } } });
    while (availableUpgrades(state).length > 0) {
      state = {
        ...state,
        upgrades: [...state.upgrades, ...availableUpgrades(state)],
      };
    }
    const { user } = renderGame({
      plots: { cabbage: { unlocked: true } },
      upgrades: state.upgrades,
    });
    await openTab(user, 'Upgrades');
    expect(screen.getByTestId('store')).toHaveTextContent(
      'Nothing to buy right now'
    );
  });

  test('nothing is listed before the first purchase', async () => {
    const { user } = renderGame({ plots: { cabbage: { unlocked: true } } });
    await openTab(user, 'Upgrades');
    expect(screen.queryByTestId('owned-upgrades')).not.toBeInTheDocument();
  });
});

describe('<MaterialsPanel />', () => {
  test('raw goods show from the start, each paired with its refined good', () => {
    renderGame();
    for (const raw of ['geodes', 'wormCastings', 'clay']) {
      expect(screen.getByTestId(`material-pair-${raw}`)).toBeInTheDocument();
    }
    const clay = screen.getByTestId('material-pair-clay');
    expect(within(clay).getByTestId('material-clay')).toHaveTextContent('Clay');
    expect(clay).toHaveTextContent('Terra Cotta Pots: learn Pottery');
    expect(screen.queryByTestId('material-clayPots')).not.toBeInTheDocument();
  });

  test('learning the craft shows the refined good beside its raw good', () => {
    renderGame({
      upgrades: ['gnomeVillage', 'pottery'],
      resources: { clay: 12, clayPots: 3 },
    });
    const clay = screen.getByTestId('material-pair-clay');
    expect(within(clay).getByTestId('material-clay')).toHaveTextContent(
      '12 / 200'
    );
    expect(within(clay).getByTestId('material-clayPots')).toHaveTextContent(
      '3 / 100'
    );
    expect(
      within(screen.getByTestId('material-pair-geodes')).queryByTestId(
        'material-prisms'
      )
    ).not.toBeInTheDocument();
  });

  test('a lucky click shows what it found on the button', async () => {
    const { user } = renderGame();
    const button = screen.getByRole('button', { name: 'Gather Nectar' });
    // 2% a click: 200 clicks find something with this seed.
    for (let i = 0; i < 200; i++) await user.click(button);
    expect(screen.getByTestId('find-crystalis')).toHaveTextContent('+1 🌲');
    expect(screen.getByTestId('material-geodes')).not.toHaveTextContent(
      /Resin0 \//
    );
    // 200 real clicks: slow under coverage.
  }, 20_000);
});
