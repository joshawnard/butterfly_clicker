import { screen, within } from '@testing-library/react';

import { GOLDEN } from '../game/config';
import { openTab, renderGame } from './renderGame';

const plots = {
  clover: { unlocked: true, plants: 3, kaleidoscopes: 2 },
  milkweed: { unlocked: true, plants: 5, kaleidoscopes: 10 },
};

describe('the golden chrysalis', () => {
  test('is not there until something has been released', () => {
    renderGame();
    expect(screen.queryByTestId('golden-chrysalis')).toBeNull();
  });

  test.each(['cards', 'meadow'] as const)('says when: %s', async (look) => {
    const { user } = renderGame({
      plots,
      golden: { ripeness: GOLDEN.ripeSec - 7200 },
      settings: { gardenLook: look },
    });
    await user.click(screen.getByTestId('golden-chrysalis'));
    expect(screen.queryByTestId('golden-reveal')).toBeNull();
    expect(screen.getByText(/^Ripe in 2h/)).toBeInTheDocument();
  });

  test('opens once ripe, and the next one starts after', async () => {
    const { user } = renderGame({
      plots: { milkweed: plots.milkweed },
      golden: { ripeness: GOLDEN.ripeSec },
    });
    await user.click(screen.getByTestId('golden-chrysalis'));
    const reveal = screen.getByTestId('golden-reveal');
    expect(reveal).toHaveTextContent(/A golden \w+/);
    expect(reveal).toHaveTextContent('Level 0 → 1');
    expect(reveal).toHaveTextContent('Gold dust 1/5');
    await user.click(within(reveal).getByRole('button'));
    expect(screen.queryByTestId('golden-reveal')).toBeNull();
    expect(screen.getByTestId('golden-chrysalis')).toHaveAccessibleName(
      /ripe in 20h/
    );
  });

  test('gold dust is spent in Progress', async () => {
    const { user } = renderGame({
      plots,
      golden: { dust: 5, levels: { clover: 1 } },
    });
    await openTab(user, 'Progress');
    const card = screen.getByTestId('golden-butterflies');
    expect(within(card).getAllByRole('button')).toHaveLength(2);
    await user.click(
      screen.getByRole('button', {
        name: 'Level up Clouded Sulphur with gold dust',
      })
    );
    expect(screen.getByTestId('golden-clover')).toHaveTextContent(
      'Level 2 · +20%'
    );
    expect(screen.getByTestId('gold-dust')).toHaveTextContent('0/5');
    expect(screen.getByTestId('season-golden')).toHaveTextContent(
      '2 golden levels'
    );
    expect(within(card).queryByRole('button')).toBeNull();
  });

  test('high levels show on the plot', () => {
    renderGame({
      plots,
      golden: { levels: { clover: 4, milkweed: 10 } },
      settings: { gardenLook: 'meadow' },
    });
    expect(screen.getByTestId('golden-visit-milkweed')).toBeInTheDocument();
    expect(screen.queryByTestId('golden-visit-clover')).toBeNull();
    expect(screen.getByTestId('unlocked-plot-section-milkweed')).toHaveClass(
      'bed-golden'
    );
  });
});
