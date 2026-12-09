import { screen } from '@testing-library/react';

import { clickTimes, renderGame } from './tests/renderGame';

describe('<ButterflyClicker />', () => {
  test('renders the garden and the mine button', () => {
    renderGame();
    expect(
      screen.getByRole('heading', { name: 'Butterfly Garden Clicker' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Mine Crystalis' })
    ).toBeInTheDocument();
  });

  describe('clicking mine crystalis', () => {
    test('increments CRYSTALIS', async () => {
      const { user } = renderGame();
      await clickTimes(
        user,
        screen.getByRole('button', { name: 'Mine Crystalis' }),
        3
      );
      expect(screen.getByText('Crystalis: 3')).toBeInTheDocument();
    });

    test('fertilizer and water have their own mine buttons', async () => {
      const { user } = renderGame();
      await user.click(screen.getByRole('button', { name: 'Mine Fertilizer' }));
      await user.click(screen.getByRole('button', { name: 'Mine Water' }));
      expect(screen.getByText('Fertilizer: 1')).toBeInTheDocument();
      expect(screen.getByText('Water: 101')).toBeInTheDocument();
    });

    test('shows the storage cap and marks it full', () => {
      renderGame({ resources: { crystalis: 1000 } });
      expect(screen.getByTestId('resource-crystalis')).toHaveTextContent(
        '/ 1,000 full'
      );
    });
  });
});
