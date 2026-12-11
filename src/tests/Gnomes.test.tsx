import { screen, within } from '@testing-library/react';

import { DeepPartial, GameState } from '../game/state';
import { openTab, renderGame } from './renderGame';

const village = {
  upgrades: ['gnomeVillage' as const],
  resources: { mushrooms: 200 },
  plots: { cabbage: { unlocked: true } },
};

const renderVillage = async (state: DeepPartial<GameState>) => {
  const utils = renderGame(state);
  await openTab(utils.user, 'Village');
  return utils;
};

describe('<Gnomes />', () => {
  test('hidden until the Gnome Village is bought', () => {
    renderGame();
    expect(
      screen.queryByRole('tab', { name: /Village/ })
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId('gnomes')).not.toBeInTheDocument();
  });

  test('hiring needs housing', async () => {
    const { user } = await renderVillage({
      ...village,
      resources: { crystalis: 2000, mushrooms: 200 },
    });
    const panel = screen.getByTestId('gnomes');
    const hire = within(panel).getByRole('button', { name: 'Hire Gnome' });

    expect(hire).toBeDisabled();
    expect(panel).toHaveTextContent('Build housing to hire more.');

    await user.click(screen.getByRole('button', { name: 'Build Leaf Tent' }));
    expect(panel).toHaveTextContent('Population: 0 / 2');
    expect(hire).not.toBeDisabled();

    await user.click(hire);
    await user.click(hire);
    expect(panel).toHaveTextContent('Population: 2 / 2');
    expect(panel).toHaveTextContent('Unemployed: 2');
    expect(panel).toHaveTextContent('Gnome Camp');
    expect(hire).toBeDisabled();
  });

  test('assigning jobs moves gnomes out of unemployment', async () => {
    const { user } = await renderVillage({ ...village, population: 2 });
    const panel = screen.getByTestId('gnomes');
    const add = within(panel).getByRole('button', { name: 'Add Composter' });
    const remove = within(panel).getByRole('button', {
      name: 'Remove Composter',
    });

    expect(remove).toBeDisabled();
    await user.click(add);
    await user.click(add);
    expect(
      within(screen.getByTestId('job-composter')).getByText('2')
    ).toBeInTheDocument();
    expect(panel).toHaveTextContent('Unemployed: 0');
    expect(add).toBeDisabled();

    await user.click(remove);
    expect(panel).toHaveTextContent('Unemployed: 1');
  });

  test('idle gnomes lower happiness', async () => {
    await renderVillage({ ...village, population: 4, jobs: { composter: 2 } });
    // 60 − 20 × 2/4 = 50
    expect(screen.getByTestId('gnomes')).toHaveTextContent('Happiness: 50%');
  });

  test('the settlement title also shows in the top bar', () => {
    renderGame({ ...village, population: 2 });
    expect(screen.getByRole('banner')).toHaveTextContent('Gnome Camp');
  });

  test('specialist roles appear with their workshop and show slots', async () => {
    await renderVillage({
      ...village,
      upgrades: ['gnomeVillage', 'geodeSifting'],
      population: 3,
      buildings: { gemWorkshop: 1 },
    });
    expect(screen.getByTestId('job-gemCutter')).toHaveTextContent(
      'Amber Polisher'
    );
    expect(screen.getByTestId('job-gemCutter')).toHaveTextContent('0 / 2');
  });

  test('the Guardian job needs Wasp Watch', async () => {
    await renderVillage({ ...village, population: 1 });
    expect(screen.queryByTestId('job-guardian')).not.toBeInTheDocument();
  });
});
