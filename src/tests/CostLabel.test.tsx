import { screen, within } from '@testing-library/react';

import { UPGRADES } from '../game/config';
import { openTab, renderGame } from './renderGame';

test('a price beside a button is one chip per part, marking what you lack', async () => {
  const { user } = renderGame({
    upgrades: ['gnomeVillage'],
    resources: { crystalis: 1e6, mushrooms: 25 },
  });
  await openTab(user, 'Upgrades');
  const card = screen.getByTestId('upgrade-mushroom.oyster');
  const { crystalis, mushrooms } = UPGRADES['mushroom.oyster'].cost;
  expect([crystalis, mushrooms]).toEqual([2000, 50]);

  const enough = within(card).getByTitle('Nectar');
  const short = within(card).getByTitle('Mushrooms: 25 more');
  expect(card).not.toHaveTextContent('+ 🍄');
  expect(enough).not.toHaveClass('cost-short');
  expect(short).toHaveClass('cost-short');
  expect(short.style.getPropertyValue('--have')).toBe('50%');
});
