import { screen } from '@testing-library/react';

import { nectarBoosts } from '../game/selectors';
import { makeState } from '../game/state';
import { openTab, renderGame } from './renderGame';

const plots = { milkweed: { unlocked: true, plants: 5, kaleidoscopes: 10 } };

describe('Nectar boosts', () => {
  test('each boost is measured, and they multiply together', () => {
    const { boosts, total } = nectarBoosts(
      makeState({
        plots,
        buffs: [{ id: 'massEmergence', remaining: 40 }],
        events: {
          active: [
            { id: 'festival', remaining: 30 },
            { id: 'fairyBloom', plot: 'milkweed', remaining: 60 },
            // Helps something else, so it isn't a Nectar boost.
            { id: 'turningSoil', remaining: 60 },
          ],
        },
      })
    );
    expect(boosts.map((b) => b.id)).toEqual([
      'massEmergence',
      'festival',
      'fairyBloom',
    ]);
    expect(boosts.map((b) => Math.round(b.factor * 10) / 10)).toEqual([
      7, 1.5, 3,
    ]);
    expect(total).toBeCloseTo(31.5);
  });

  test('a click boost or an idle garden shows none', () => {
    const none = { boosts: [], total: 1 };
    expect(nectarBoosts(makeState({ plots }))).toEqual(none);
    expect(
      nectarBoosts(
        makeState({ plots, buffs: [{ id: 'kaleidoscopeBurst', remaining: 9 }] })
      )
    ).toEqual(none);
    expect(
      nectarBoosts(
        makeState({ buffs: [{ id: 'massEmergence', remaining: 9 }] })
      )
    ).toEqual(none);
  });

  test('the card shows the multiplier and time left', () => {
    renderGame({ plots, buffs: [{ id: 'massEmergence', remaining: 40 }] });
    const chip = screen.getByTestId('nectar-boosts');
    expect(chip).toHaveTextContent('×7');
    expect(chip).toHaveAttribute('title', 'Mass Emergence ×7, 40s left');
  });

  test('a release pops up what it added to the rate', async () => {
    const { user } = renderGame({
      plots: { milkweed: { ...plots.milkweed, butterflies: 1e6 } },
    });
    await openTab(user, 'Garden');
    expect(screen.queryByTestId('rate-gain')).toBeNull();
    await user.click(screen.getByTestId('move-kaleidoscope-milkweed'));
    expect(screen.getByTestId('rate-gain')).toHaveTextContent(/^▲ \+\d/);
  });
});
