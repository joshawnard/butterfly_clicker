import { screen, within } from '@testing-library/react';

import { KEEPSAKE_IDS } from '../game/rareGoods';
import { openTab, renderGame } from './renderGame';

const base = {
  plots: {
    milkweed: { unlocked: true, plants: 5 },
    thistle: { unlocked: true, plants: 5 },
  },
  upgrades: [
    'gnomeVillage',
    'tradingPost',
    'soilMixing',
    'gemCutting',
  ] as never,
  resources: { wormCastings: 1e6, richLoam: 1e6, prisms: 1e6 },
};

describe("the trader's rare goods", () => {
  test('a find for a plot you choose, and a keepsake', async () => {
    const { user } = renderGame({
      ...base,
      trader: {
        visit: { left: 7200, finds: ['seedTin'], keepsake: 'musicBox' },
      },
    });
    await openTab(user, 'Market');
    const shelf = screen.getByTestId('rare-goods');
    expect(shelf).toHaveTextContent('Here for 2h');
    await user.selectOptions(
      within(shelf).getByRole('combobox', { name: 'Plot for the Seed tin' }),
      'milkweed'
    );
    await user.click(screen.getByRole('button', { name: 'Buy Seed tin' }));
    expect(screen.queryByTestId('ware-seedTin')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Buy Music box' }));
    expect(screen.getByTestId('keepsakes')).toHaveTextContent('Keepsakes 1/10');
    expect(shelf).toHaveTextContent('More in');
    await openTab(user, 'Progress');
    expect(screen.getByTestId('season-keepsakes')).toHaveTextContent('1 of 10');
  });

  test('a full set puts the stall in the garden', () => {
    renderGame({ ...base, trader: { keepsakes: [...KEEPSAKE_IDS] } });
    expect(screen.getByTestId('garden-stall')).toBeInTheDocument();
  });

  test('no stall before that, and no rare goods without a market', () => {
    renderGame();
    expect(screen.queryByTestId('garden-stall')).toBeNull();
    expect(screen.queryByRole('tab', { name: /Market/ })).toBeNull();
  });
});
