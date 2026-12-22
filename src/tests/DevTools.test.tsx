import { screen } from '@testing-library/react';

import { renderGame } from './renderGame';

test('dev tools fire an event on a chosen plot and spawn a sighting', async () => {
  const { user } = renderGame({
    plots: {
      cabbage: { unlocked: true, plants: 5 },
      clover: { unlocked: true, plants: 5 },
    },
  });
  await user.click(screen.getByText('Dev tools'));
  expect(screen.getByRole('button', { name: 'Wasp raid' })).toBeDisabled();

  await user.selectOptions(screen.getByLabelText('Send to'), 'White clover');
  await user.click(screen.getByRole('button', { name: 'Fairy dust' }));
  expect(screen.getByTestId('fairy-clover')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Spawn a sighting' }));
  expect(
    screen.getByRole('button', { name: 'Rare sighting' })
  ).toBeInTheDocument();
});
