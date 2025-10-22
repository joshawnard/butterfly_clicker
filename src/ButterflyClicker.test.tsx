import React from 'react';
import { render, screen } from '@testing-library/react';

import ButterflyClicker from './ButterflyClicker';
import userEvent from '@testing-library/user-event';

test('renders learn react link', () => {
  render(<ButterflyClicker />);

  userEvent.click(screen.getByRole('button', { name: 'Mine Crystalis' }));
});

describe('<ButterflyClicker />', () => {
  describe('clicking mine crystalis', () => {
    test('increments CRYSTALIS', () => {
      render(<ButterflyClicker />);

      const mineCrystalisButton = screen.getByRole('button', {
        name: 'Mine Crystalis',
      });

      userEvent.click(mineCrystalisButton);
      userEvent.click(mineCrystalisButton);
      userEvent.click(mineCrystalisButton);

      expect(screen.getByText('Crystalis: 3')).toBeInTheDocument();
    });
  });
});
