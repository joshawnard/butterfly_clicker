import React from 'react';
import { render, screen } from '@testing-library/react';

import ButterflyClicker from './ButterflyClicker';
import userEvent from '@testing-library/user-event';

test('renders and can click mine button', async () => {
  render(<ButterflyClicker />);

  await userEvent.click(screen.getByRole('button', { name: 'Mine Crystalis' }));
});

describe('<ButterflyClicker />', () => {
  describe('clicking mine crystalis', () => {
    test('increments CRYSTALIS', async () => {
      render(<ButterflyClicker />);

      const mineCrystalisButton = screen.getByRole('button', {
        name: 'Mine Crystalis',
      });

      await userEvent.click(mineCrystalisButton);
      await userEvent.click(mineCrystalisButton);
      await userEvent.click(mineCrystalisButton);

      expect(screen.getByText('Crystalis: 3')).toBeInTheDocument();
    });
  });
});
