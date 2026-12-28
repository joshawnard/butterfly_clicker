import { screen, within } from '@testing-library/react';

import { ACHIEVEMENT_IDS } from '../game/config';
import { achievementProgress, isEarned } from '../game/achievements';
import { makeState } from '../game/state';
import { openTab, renderGame } from './renderGame';

describe('milestone progress', () => {
  test('locked milestones show how close they are', async () => {
    const { user } = renderGame({
      stats: { clicks: 250 },
      achievements: ['clicker'],
    });
    await openTab(user, 'Progress');
    const meter = screen.getByTestId('progress-clickFiend');
    expect(meter).toHaveTextContent('250 / 1,000');
    expect(within(meter).getByRole('meter')).toHaveAttribute(
      'aria-valuenow',
      '250'
    );
    // Earned ones, and goals of a single step, have no bar.
    expect(screen.queryByTestId('progress-clicker')).toBeNull();
    expect(screen.queryByTestId('progress-newSeason')).toBeNull();
  });

  test('every goal is measurable, and a new garden has earned none', () => {
    const fresh = makeState();
    for (const id of ACHIEVEMENT_IDS) {
      const [have, need] = achievementProgress(fresh, id);
      expect(Number.isFinite(have), id).toBe(true);
      expect(need, id).toBeGreaterThan(0);
      expect(isEarned(fresh, id), id).toBe(false);
    }
  });
});
