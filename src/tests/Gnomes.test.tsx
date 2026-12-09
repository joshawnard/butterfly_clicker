import { screen, within } from '@testing-library/react';

import { renderGame } from './renderGame';

const village = {
  upgrades: ['gnomeVillage' as const],
  plots: { cabbage: { unlocked: true } },
};

describe('<Gnomes />', () => {
  test('hidden until the Gnome Village is bought', () => {
    renderGame();
    expect(screen.queryByTestId('gnomes')).not.toBeInTheDocument();
  });

  test('hiring needs housing', async () => {
    const { user } = renderGame({ ...village, resources: { crystalis: 1000 } });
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
    const { user } = renderGame({ ...village, population: 2 });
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

  test('idle gnomes lower happiness', () => {
    renderGame({ ...village, population: 4, jobs: { composter: 2 } });
    // 60 − 20 × 2/4 = 50
    expect(screen.getByTestId('gnomes')).toHaveTextContent('Happiness: 50%');
  });

  test('specialist roles appear with their workshop and show slots', () => {
    renderGame({
      ...village,
      upgrades: ['gnomeVillage', 'geodeSifting'],
      population: 3,
      buildings: { gemWorkshop: 1 },
    });
    expect(screen.getByTestId('job-gemCutter')).toHaveTextContent('Gem Cutter');
    expect(screen.getByTestId('job-gemCutter')).toHaveTextContent('0 / 2');
  });

  test('the Guardian job needs Wasp Watch', () => {
    renderGame({ ...village, population: 1 });
    expect(screen.queryByTestId('job-guardian')).not.toBeInTheDocument();
  });
});
