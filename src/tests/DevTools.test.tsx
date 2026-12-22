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

test('dev tools change the time of day, and the badge explains it', async () => {
  const { user } = renderGame({});
  const badge = screen.getByTestId('day-badge');
  expect(badge).toHaveTextContent('Dawn');
  await user.click(screen.getByText('Dev tools'));
  await user.click(screen.getByRole('button', { name: 'Night' }));
  expect(badge).toHaveTextContent('Night');
  expect(screen.getByTestId('moon')).toBeInTheDocument();
  await user.click(badge);
  expect(screen.getByText('Chrysalises hatch 15% faster')).toBeVisible();
  await user.click(badge);
  await user.click(screen.getByRole('button', { name: 'Day' }));
  expect(screen.getByTestId('sun')).toBeInTheDocument();
  expect(screen.getByTestId('clouds').children).toHaveLength(4);
  expect(screen.queryByTestId('moon')).not.toBeInTheDocument();
});

test('bees are out by day and home at night', async () => {
  const { user } = renderGame({ upgrades: ['blend.1'] });
  const bees = () => document.querySelectorAll('.bee');
  await user.click(screen.getByText('Dev tools'));
  await user.click(screen.getByRole('button', { name: 'Day' }));
  expect(bees()).toHaveLength(1);
  await user.click(screen.getByRole('button', { name: 'Night' }));
  expect(bees()).toHaveLength(0);
});
