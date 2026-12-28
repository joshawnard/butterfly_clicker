import { screen, within } from '@testing-library/react';

import { openTab, renderGame } from './renderGame';

const busy = {
  resources: { fertilizer: 500 },
  plots: {
    cabbage: {
      unlocked: true,
      plants: 2,
      butterflies: 60,
      chrysalises: 5,
      readyIn: 0,
    },
    clover: { unlocked: true, plants: 2, butterflies: 1 },
  },
};

describe('Garden tab', () => {
  test('Release all releases every ready group', async () => {
    const { user } = renderGame(busy);
    const button = screen.getByTestId('release-all');
    expect(button).toHaveTextContent(/Release all \(\d+ groups\)/);
    await user.click(button);
    expect(button).toBeDisabled();
    expect(screen.getByTestId('flower-garden')).toHaveTextContent(
      'Common Buckeye'
    );
  });

  test('the Garden tab counts the plots that need you', () => {
    renderGame(busy);
    expect(screen.getByRole('tab', { name: /Garden/ })).toHaveTextContent('1');
  });

  test('a folded band shows a summary and stays folded', async () => {
    const { user } = renderGame(busy);
    const band = screen.getByTestId('band-backyard');
    await user.click(within(band).getByRole('button', { name: /Backyard/ }));
    expect(screen.queryByTestId('unlocked-plot-section-cabbage')).toBeNull();
    expect(screen.getByTestId('band-summary-backyard')).toHaveTextContent(
      /🦋 [\d.]+\/s · 1 needs you/
    );
    await openTab(user, 'Progress');
    await openTab(user, 'Garden');
    expect(screen.queryByTestId('unlocked-plot-section-cabbage')).toBeNull();
    await user.click(
      within(screen.getByTestId('band-backyard')).getByRole('button', {
        name: /Backyard/,
      })
    );
    expect(
      screen.getByTestId('unlocked-plot-section-cabbage')
    ).toBeInTheDocument();
  });

  test('the Release button counts butterflies, then says Release when full', () => {
    renderGame(busy);
    expect(screen.getByTestId('release-have-cabbage')).toHaveTextContent(
      /^Release$/
    );
    expect(screen.getByTestId('release-have-clover')).toHaveTextContent(/^1$/);
    // Full buttons change colour.
    expect(screen.getByTestId('move-kaleidoscope-cabbage')).toHaveClass(
      'release-ready'
    );
    expect(screen.getByTestId('move-kaleidoscope-clover')).not.toHaveClass(
      'release-ready'
    );
  });
});

describe('resource rates', () => {
  test('a draining store says when it runs dry, in an amber chip', () => {
    renderGame({
      resources: { water: 10 },
      plots: { cabbage: { unlocked: true, plants: 10 } },
    });
    expect(screen.getByTestId('rate-water')).toHaveClass('down');
    expect(screen.getByTestId('rate-water')).toHaveTextContent(
      /^▼ -[\d.]+\/s$/
    );
    expect(screen.getByTestId('outlook-water')).toHaveTextContent(/^empty in /);
    expect(screen.getByTestId('outlook-water')).toHaveClass('soon');
  });

  test('a store that will last for ages says nothing about running out', () => {
    renderGame({
      plots: { cabbage: { unlocked: true, plants: 20 } },
      resources: { water: 4.99e12 },
    });
    expect(screen.getByTestId('rate-water')).toHaveTextContent(/^▼/);
    expect(screen.queryByTestId('outlook-water')).toBeNull();
  });
});

describe('gnome jobs', () => {
  test('each job says what it does and what one gnome makes', async () => {
    const { user } = renderGame({
      upgrades: ['gnomeVillage'],
      plots: { cabbage: { unlocked: true } },
    });
    await openTab(user, 'Village');
    const row = screen.getByTestId('job-composter');
    expect(row).toHaveTextContent('Turns garden scraps into fertilizer.');
    expect(screen.getByTestId('job-output-composter')).toHaveTextContent(
      /🍂\/s each$/
    );
  });
});

describe('Flower Garden room', () => {
  test('new ground grows in once, not each time you come back', async () => {
    const { user } = renderGame({
      resources: { crystalis: 1e9 },
      settings: { gardenLook: 'meadow' },
    });
    await user.click(screen.getByTestId('expand-garden'));
    expect(screen.getByTestId('garden-ground-0')).toHaveClass('is-new');
    await openTab(user, 'Progress');
    await openTab(user, 'Garden');
    expect(screen.getByTestId('garden-ground-0')).not.toHaveClass('is-new');
  });

  test('shows groups against room, and warns when crowded', () => {
    renderGame({ plots: { cabbage: { unlocked: true, kaleidoscopes: 40 } } });
    expect(screen.getByTestId('garden-expand')).toHaveTextContent(
      '40 / 25 groups · 15 earn half'
    );
    expect(screen.getByTestId('garden-crowded')).toHaveTextContent(
      'Crowded: 15 groups earn half'
    );
  });

  test('Expand is always there, and each one grows the garden', async () => {
    const { user } = renderGame({
      resources: { crystalis: 1e9 },
      plots: { cabbage: { unlocked: true, kaleidoscopes: 40 } },
    });
    const expand = screen.getByTestId('expand-garden');
    expect(expand).toHaveTextContent('Expand: Meadow Corner');
    expect(screen.queryByTestId('garden-ground-0')).toBeNull();
    await user.click(expand);
    expect(screen.getByTestId('garden-ground-0')).toBeInTheDocument();
    expect(screen.getByTestId('expand-garden')).toHaveTextContent(
      'Expand: Hedgerow'
    );
    expect(screen.queryByTestId('garden-crowded')).toBeNull();
    const scene = screen
      .getByTestId('flower-garden')
      .querySelector<HTMLElement>('.garden-scene')!;
    expect(scene.style.getPropertyValue('--grown')).toBe('1');
  });

  test('no warning with room to spare', () => {
    renderGame({ plots: { cabbage: { unlocked: true, kaleidoscopes: 10 } } });
    expect(screen.queryByTestId('garden-crowded')).toBeNull();
  });
});

describe('dev tools Skip', () => {
  test('skips as time away by default, or live with the box ticked', async () => {
    const { user } = renderGame({
      resources: { crystalis: 0 },
      plots: { cabbage: { unlocked: true, kaleidoscopes: 2 } },
    });
    await user.click(screen.getByText('Dev tools'));
    const box = screen.getByRole('checkbox', {
      name: 'Random events while skipping',
    });
    expect(box).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Skip 10 minutes' }));
    expect(
      screen.getByRole('dialog', { name: 'While you were away' })
    ).toHaveTextContent('10m');
    await user.click(screen.getByRole('button', { name: 'Nice' }));
    await user.click(box);
    expect(box).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Skip 10 minutes' }));
    expect(
      screen.queryByRole('dialog', { name: 'While you were away' })
    ).toBeNull();
  });
});

describe('gather dock', () => {
  test('appears once the Gather card scrolls away, and gathers', async () => {
    // Pretend the Gather card has scrolled up out of view.
    class AwayObserver {
      constructor(private cb: IntersectionObserverCallback) {}
      observe() {
        this.cb(
          [
            {
              isIntersecting: false,
              boundingClientRect: { top: -500 },
            } as IntersectionObserverEntry,
          ],
          this as unknown as IntersectionObserver
        );
      }
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', AwayObserver);
    try {
      const { user } = renderGame();
      const dock = await screen.findByTestId('gather-dock');
      // Amounts on every button.
      expect(screen.getByTestId('dock-amount-water')).toHaveTextContent('10');
      // Nectar isn't in the dock: its own card stays pinned at the top.
      expect(within(dock).queryByRole('button', { name: /Nectar/ })).toBeNull();
      await user.click(
        within(dock).getByRole('button', { name: 'Compost Fertilizer' })
      );
      expect(screen.getByTestId('amount-fertilizer')).toHaveTextContent('1');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test('lists found materials with their amounts', async () => {
    class AwayObserver {
      constructor(private cb: IntersectionObserverCallback) {}
      observe() {
        this.cb(
          [
            {
              isIntersecting: false,
              boundingClientRect: { top: -500 },
            } as IntersectionObserverEntry,
          ],
          this as unknown as IntersectionObserver
        );
      }
      disconnect() {}
    }
    vi.stubGlobal('IntersectionObserver', AwayObserver);
    try {
      renderGame({ resources: { geodes: 120, fertilizer: 12_345 } });
      await screen.findByTestId('gather-dock');
      expect(screen.getByTestId('dock-material-geodes')).toHaveTextContent(
        '120'
      );
      expect(screen.getByTestId('dock-amount-fertilizer')).toHaveTextContent(
        '12.3K'
      );
    } finally {
      vi.unstubAllGlobals();
    }
  });

  test('stays hidden while the Gather card is in view', () => {
    renderGame();
    expect(screen.queryByTestId('gather-dock')).toBeNull();
  });
});
