import { screen } from '@testing-library/react';

import { PLOT_IDS } from '../game/config';
import { openTab, renderGame } from './renderGame';

const shrine = (unlocked: boolean) =>
  renderGame({
    upgrades: ['shrine'],
    plots: Object.fromEntries(PLOT_IDS.map((id) => [id, { unlocked }])),
    devotion: { deity: 'sun', complete: true, wondersBuilt: ['sun'] },
  });

describe('New Season', () => {
  test('waits until every plot is open', async () => {
    const { user } = shrine(false);
    await openTab(user, 'Shrine');
    expect(screen.getByTestId('new-season')).toHaveTextContent(
      'Open all 20 plots'
    );
    expect(screen.getByTestId('start-season')).toBeDisabled();
  });

  test('asks first, then starts the garden again', async () => {
    const { user } = shrine(true);
    await openTab(user, 'Shrine');
    await user.click(screen.getByTestId('start-season'));
    // Nothing yet: it asks.
    expect(screen.getByTestId('new-season')).toBeInTheDocument();
    await user.click(screen.getByTestId('start-season-confirm'));
    expect(screen.queryByTestId('new-season')).toBeNull();
    await openTab(user, 'Progress');
    expect(screen.getByTestId('achievements')).toHaveTextContent(
      /Lasting blessings/
    );
  });
});
