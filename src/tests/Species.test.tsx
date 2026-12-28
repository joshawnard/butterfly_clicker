import { screen, within } from '@testing-library/react';

import { PLOTS, PLOT_IDS } from '../game/config';
import { openTab, renderGame } from './renderGame';

const unlockedThrough = (n: number) =>
  Object.fromEntries(
    PLOT_IDS.slice(0, n).map((id) => [id, { unlocked: true }])
  );

describe('plots by band', () => {
  test('a new game shows the first two species and hides the rest', () => {
    renderGame();
    expect(screen.getByTestId('plot-unlock-cabbage')).toBeInTheDocument();
    expect(screen.getByTestId('plot-unlock-clover')).toBeInTheDocument();
    expect(screen.queryByTestId('plot-unlock-thistle')).not.toBeInTheDocument();
    expect(screen.getByTestId('more-species')).toHaveTextContent(
      '18 more species to discover'
    );
  });

  test('bands get headers with how many species are found', () => {
    renderGame({ plots: unlockedThrough(5) });
    expect(screen.getByTestId('band-backyard')).toHaveTextContent('4/4 found');
    expect(screen.getByTestId('band-garden')).toHaveTextContent('1/4 found');
    expect(screen.queryByTestId('band-iconic')).not.toBeInTheDocument();
  });

  test('rare species show what habitat they need', () => {
    renderGame({ plots: unlockedThrough(8) });
    const card = screen.getByTestId('plot-unlock-milkweed');
    expect(within(card).getByTestId('habitat-milkweed')).toHaveTextContent(
      'Rich Loam'
    );
    expect(within(card).getByText('Declining')).toBeInTheDocument();
  });

  test('unlocked plots show their plant and butterfly sprites', () => {
    renderGame({ plots: unlockedThrough(1) });
    const card = screen.getByTestId('unlocked-plot-section-cabbage');
    expect(card).toHaveTextContent(PLOTS.cabbage.butterfly);
    expect(card.querySelector('[data-sprite="cabbage"]')).not.toBeNull();
    const plant = card.querySelector('[data-plant="cabbage"]')!;
    const butterfly = card.querySelector('[data-sprite="cabbage"]')!;
    expect(Number(plant.getAttribute('width'))).toBeGreaterThan(
      Number(butterfly.getAttribute('width'))
    );
  });

  test('locked plots show the plant, with the butterfly still a mystery', () => {
    renderGame();
    const card = screen.getByTestId('plot-unlock-clover');
    expect(card.querySelector('[data-plant="clover"]')).not.toBeNull();
    expect(card).toHaveTextContent('Undiscovered');
    expect(card).not.toHaveTextContent(PLOTS.clover.butterfly);
  });
});

describe('rare sightings', () => {
  test('clicking the sighting gives a reward and logs it', async () => {
    const { user } = renderGame({
      plots: { cabbage: { unlocked: true, kaleidoscopes: 5 } },
      sighting: { timer: 200, active: { remaining: 10, x: 0.5, y: 0.5 } },
    });
    await user.click(screen.getByRole('button', { name: 'Rare sighting' }));
    expect(
      screen.queryByRole('button', { name: 'Rare sighting' })
    ).not.toBeInTheDocument();
    expect(screen.getByTestId('journal')).toHaveTextContent('Rare sighting!');
  });

  test('a sighting floats over the whole page, not just the garden', () => {
    renderGame({
      plots: { cabbage: { unlocked: true } },
      sighting: { timer: 200, active: { remaining: 10, x: 0.9, y: 0.8 } },
    });
    const sighting = screen.getByRole('button', { name: 'Rare sighting' });
    expect(screen.getByTestId('flower-garden')).not.toContainElement(sighting);
    expect(sighting).toHaveStyle({ left: '90%', top: '80%' });
  });

  test('a blessed plot says what its fairy did', () => {
    renderGame({
      plots: { cabbage: { unlocked: true, plants: 3 } },
      events: {
        active: [{ id: 'fairyDust', remaining: 90, plot: 'cabbage' }],
      },
    });
    expect(screen.getByTestId('blessing-cabbage')).toHaveTextContent(
      '🧚 Hatching ×3 · 1m 30s'
    );
    expect(screen.getByTestId('flower-garden')).toHaveTextContent(
      'Fairy dust: Wild petunia'
    );
  });

  test('active buffs show in the garden', () => {
    renderGame({ buffs: [{ id: 'massEmergence', remaining: 60 }] });
    expect(screen.getByTestId('flower-garden')).toHaveTextContent(
      'Mass Emergence'
    );
  });
});

describe('species upgrades and the field guide', () => {
  test('species upgrades appear in their own store group', async () => {
    const { user } = renderGame({
      resources: { crystalis: 1e6 },
      plots: { cabbage: { unlocked: true, kaleidoscopes: 1 } },
    });
    await openTab(user, 'Upgrades');
    const group = screen.getByTestId('upgrade-group-species');
    expect(group).toHaveTextContent('Common Buckeye: Host Patch');
    await user.click(
      screen.getByRole('button', { name: 'Buy Common Buckeye: Host Patch' })
    );
    expect(
      screen.queryByTestId('upgrade-cabbage.hostPatch')
    ).not.toBeInTheDocument();
  });

  test('Nectar blends have their own group, bought in one click', async () => {
    const { user } = renderGame({
      resources: { crystalis: 1e9 },
      plots: unlockedThrough(5),
    });
    await openTab(user, 'Upgrades');
    const group = screen.getByTestId('upgrade-group-blend');
    expect(group).toHaveTextContent('Black-Eyed Susan Nectar');
    expect(
      group.querySelector('[data-flower="Black-Eyed Susan"]')
    ).toBeInTheDocument();
    await user.click(within(group).getByTestId('buy-blends'));
    expect(screen.queryByTestId('upgrade-group-blend')).toBeNull();
  });

  test('the affordable filter hides what you cannot buy', async () => {
    const { user } = renderGame({
      plots: { cabbage: { unlocked: true, kaleidoscopes: 1 } },
    });
    await openTab(user, 'Upgrades');
    expect(screen.getByTestId('upgrade-cabbage.hostPatch')).toBeInTheDocument();
    await user.click(screen.getByLabelText('Only affordable'));
    expect(
      screen.queryByTestId('upgrade-cabbage.hostPatch')
    ).not.toBeInTheDocument();
  });

  test('the field guide describes species you have found', async () => {
    const { user } = renderGame({ plots: unlockedThrough(2) });
    await openTab(user, 'Progress');
    const guide = screen.getByTestId('field-guide');
    expect(guide).toHaveTextContent('Field Guide (2/20)');
    expect(within(guide).getByTestId('guide-clover')).toHaveTextContent(
      'Colias philodice'
    );
    expect(within(guide).getAllByText('Undiscovered')).toHaveLength(18);
  });
});
