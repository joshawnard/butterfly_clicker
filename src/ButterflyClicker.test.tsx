import { screen } from '@testing-library/react';

import { amountOf, clickTimes, openTab, renderGame } from './tests/renderGame';

describe('<ButterflyClicker />', () => {
  test('renders the garden and the mine button', () => {
    renderGame();
    expect(
      screen.getByRole('heading', { name: 'Butterfly Garden Clicker' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Gather Nectar' })
    ).toBeInTheDocument();
  });

  describe('clicking mine crystalis', () => {
    test('increments CRYSTALIS', async () => {
      const { user } = renderGame();
      await clickTimes(
        user,
        screen.getByRole('button', { name: 'Gather Nectar' }),
        3
      );
      expect(amountOf('crystalis')).toHaveTextContent(/^3$/);
    });

    test('fertilizer and water have their own mine buttons', async () => {
      const { user } = renderGame();
      await user.click(
        screen.getByRole('button', { name: 'Compost Fertilizer' })
      );
      await user.click(screen.getByRole('button', { name: 'Fetch Water' }));
      expect(amountOf('fertilizer')).toHaveTextContent(/^1$/);
      expect(amountOf('water')).toHaveTextContent(/^11$/);
    });

    test('Nectar has no limit; other resources show a full cap', () => {
      renderGame({ resources: { crystalis: 1e6, water: 500 } });
      expect(amountOf('crystalis')).toHaveTextContent('1.000 million');
      expect(screen.getByTestId('nectar')).not.toHaveTextContent('full');
      expect(screen.getByTestId('resource-water')).toHaveTextContent(
        '/ 500 full'
      );
    });
  });

  describe('tabs', () => {
    const tabNames = () =>
      screen.getAllByRole('tab').map((t) => t.textContent!.trim());

    test('a new game shows only the always-on tabs', () => {
      renderGame();
      const names = tabNames().join(' ');
      expect(names).toMatch(/Garden/);
      expect(names).toMatch(/Progress/);
      expect(names).toMatch(/Settings/);
      expect(names).not.toMatch(/Village|Upgrades/);
      expect(screen.getByRole('tab', { name: /Garden/ })).toHaveAttribute(
        'aria-selected',
        'true'
      );
    });

    test('Village and Upgrades appear as they unlock', () => {
      renderGame({
        resources: { crystalis: 400 },
        plots: { cabbage: { unlocked: true } },
      });
      expect(screen.getByRole('tab', { name: /Village/ })).toBeInTheDocument();
      // Sturdy Gloves is affordable, so the tab shows a count.
      expect(screen.getByRole('tab', { name: /Upgrades/ })).toHaveTextContent(
        /Upgrades\s*1/
      );
    });

    test('switching tabs swaps the panel', async () => {
      const { user } = renderGame({ plots: { cabbage: { unlocked: true } } });
      expect(screen.getByTestId('plots')).toBeInTheDocument();
      await openTab(user, 'Upgrades');
      expect(screen.queryByTestId('plots')).not.toBeInTheDocument();
      expect(screen.getByTestId('store')).toBeInTheDocument();
      expect(screen.getByRole('tabpanel')).toHaveAttribute(
        'aria-labelledby',
        'tab-upgrades'
      );
    });

    test('the top bar shows what you are saving for', () => {
      renderGame({
        resources: { crystalis: 138 },
        plots: { cabbage: { unlocked: true, kaleidoscopes: 2 } },
      });
      expect(screen.getByTestId('next-goal')).toHaveTextContent(
        /Next: White clover.*(49|50)% · /
      );
    });

    test("Nectar's card shows the total and its rate together", () => {
      renderGame({ plots: { cabbage: { unlocked: true, kaleidoscopes: 2 } } });
      expect(screen.getByTestId('nectar')).toHaveTextContent(
        /^🍯 Nectar ?0 ?per second: 2/
      );
    });
  });
});

describe('the currency', () => {
  test('is Nectar, and its card shows its icon with the total', () => {
    renderGame({ plots: { cabbage: { unlocked: true, kaleidoscopes: 2 } } });
    expect(screen.getByTestId('nectar')).toHaveTextContent(/^🍯 Nectar ?\d/);
    expect(
      screen.getByRole('button', { name: 'Gather Nectar' })
    ).toBeInTheDocument();
  });
});

describe('gathering tools', () => {
  test('the Compost button shows what a click gathers', () => {
    renderGame({ upgrades: ['compostFork', 'compostFork2'] });
    expect(
      screen.getByRole('button', { name: 'Compost Fertilizer' })
    ).toHaveTextContent('+7');
    expect(
      screen.getByRole('button', { name: 'Fetch Water' })
    ).toHaveTextContent('+1');
  });
});
