import { render, screen, within } from '@testing-library/react';

import ButterflyClicker from '../ButterflyClicker';
import { DeepPartial, GameState } from '../game/state';
import { PLOTS } from '../game/config';
import { openTab, renderGame } from './renderGame';

const meadow = (state: DeepPartial<GameState> = {}) =>
  renderGame({ settings: { gardenLook: 'meadow' }, ...state });

const two = {
  cabbage: { unlocked: true, plants: 37, butterflies: 60 },
  clover: { unlocked: true, plants: 3, butterflies: 1, seeds: 1 },
};

describe('the Wild meadow look', () => {
  test('is what a new game opens with', () => {
    render(<ButterflyClicker autoTick={false} persist={false} />);
    expect(document.querySelector('.meadow')).toBeInTheDocument();
  });

  test('is picked in Settings, and cards are still there to go back to', async () => {
    const { user } = renderGame({ plots: two });
    expect(screen.queryByTestId('tended-plot')).toBeNull();
    await openTab(user, 'Settings');
    await user.selectOptions(screen.getByLabelText(/Garden/), 'meadow');
    await openTab(user, 'Garden');
    expect(screen.getByTestId('tended-plot')).toBeInTheDocument();
    await openTab(user, 'Settings');
    await user.selectOptions(screen.getByLabelText(/Garden/), 'cards');
    await openTab(user, 'Garden');
    expect(screen.queryByTestId('tended-plot')).toBeNull();
    expect(
      screen.getByTestId('unlocked-plot-section-cabbage')
    ).toHaveTextContent(PLOTS.cabbage.butterfly);
  });

  test('the Flower Garden belongs to the Garden tab', async () => {
    const { user } = meadow({ plots: two });
    expect(screen.getByTestId('flower-garden')).toBeInTheDocument();
    await openTab(user, 'Progress');
    expect(screen.queryByTestId('flower-garden')).toBeNull();
    await openTab(user, 'Garden');
    expect(screen.getByTestId('flower-garden')).toBeInTheDocument();
  });

  test('a tab opens at its top, even after scrolling down the last', async () => {
    const scrollBy = vi.spyOn(window, 'scrollBy').mockImplementation(() => {});
    const rect = vi
      .spyOn(Element.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: Element) {
        // The tabs are pinned at 40–80, and the page has scrolled 500 past.
        const top = this.classList.contains('sticky-head') ? 40 : -420;
        return new DOMRect(0, top, 100, 40);
      });
    const { user } = meadow({ plots: two });
    expect(scrollBy).not.toHaveBeenCalled();
    await openTab(user, 'Progress');
    expect(scrollBy).toHaveBeenCalledWith({ top: -500, behavior: 'instant' });
    rect.mockRestore();
    scrollBy.mockRestore();
  });

  test('with cards, the Flower Garden stays above every tab', async () => {
    const { user } = renderGame({ plots: two });
    await openTab(user, 'Progress');
    expect(screen.getByTestId('flower-garden')).toBeInTheDocument();
  });

  test('each bed draws every plant and says how many', () => {
    meadow({ plots: two });
    const bed = screen.getByTestId('unlocked-plot-section-cabbage');
    expect(bed.querySelector('canvas')).toHaveAttribute('data-count', '37');
    expect(within(bed).getByLabelText('37 plants')).toBeInTheDocument();
  });

  test('butterflies gather over a bed as its next group fills', () => {
    meadow({ plots: two });
    expect(screen.getByTestId('gathering-cabbage').children).toHaveLength(7);
    expect(screen.getByTestId('gathering-clover').children).toHaveLength(1);
  });

  test('butterflies in the air flap; those on the plants sit still', () => {
    meadow({ plots: two });
    const all = [...screen.getByTestId('gathering-cabbage').children];
    const high = all.filter((b) => parseInt((b as HTMLElement).style.top) < 20);
    expect(high).toHaveLength(4);
    for (const b of all) {
      const air = high.includes(b);
      expect(b.classList.contains('bsprite--aloft')).toBe(air);
      expect(b.classList.contains('bsprite--perched')).toBe(!air);
    }
  });

  test('the newest plot is close up first; clicking a bed picks it', async () => {
    const { user } = meadow({
      plots: two,
      resources: { crystalis: 1e6, fertilizer: 1e4, water: 1e4 },
    });
    const close = screen.getByTestId('tended-plot');
    expect(close).toHaveTextContent('White clover');
    // How rare it is belongs to the butterfly, not the plant.
    expect(screen.getByTestId('tended-butterfly')).toHaveTextContent(
      /Clouded Sulphur.*Common/
    );
    await user.click(screen.getByTestId('plant-clover-seeds'));
    expect(screen.getByTestId('plants-clover')).toHaveTextContent('4 plants');

    await user.click(screen.getByRole('button', { name: 'Tend Wild petunia' }));
    expect(close).toHaveTextContent('Common Buckeye');
    expect(screen.getByTestId('buy-item-cabbage.seeds')).toBeEnabled();
    expect(
      screen.getByRole('button', { name: 'Tend Wild petunia' })
    ).toHaveAttribute('aria-pressed', 'true');
    // Still picked after a look at another tab.
    await openTab(user, 'Progress');
    await openTab(user, 'Garden');
    expect(screen.getByTestId('tended-plot')).toHaveTextContent(
      'Common Buckeye'
    );
  });

  test('clearing a new plot brings it up close, ready to plant', async () => {
    const { user } = meadow({
      plots: { cabbage: { unlocked: true } },
      resources: { crystalis: 1e6 },
    });
    await user.click(screen.getByRole('button', { name: 'Tend Wild petunia' }));
    await user.click(
      screen.getByRole('button', { name: 'Unlock White clover plot' })
    );
    expect(screen.getByTestId('tended-plot')).toHaveTextContent('White clover');
  });

  test('Release all sends butterflies up from every plot it releases', async () => {
    const { user } = meadow({
      plots: {
        cabbage: { unlocked: true, plants: 5, butterflies: 60 },
        clover: { unlocked: true, plants: 5, butterflies: 1000 },
        thistle: { unlocked: true, plants: 5, butterflies: 0 },
      },
    });
    expect(screen.queryByTestId('release-flight-cabbage')).toBeNull();
    await user.click(screen.getByTestId('release-all-backyard'));
    expect(screen.getByTestId('release-flight-cabbage')).toBeInTheDocument();
    expect(screen.getByTestId('release-flight-clover')).toBeInTheDocument();
    expect(screen.queryByTestId('release-flight-thistle')).toBeNull();
  });

  test('groups are released from a bed, or a whole tier at once', async () => {
    const { user } = meadow({ plots: two });
    await user.click(screen.getByTestId('move-kaleidoscope-cabbage'));
    expect(screen.getByTestId('flower-garden')).toHaveTextContent(
      'Common Buckeye'
    );
    // The rest of the tier from its sign; the button goes once none are left.
    await user.click(
      screen.getByRole('button', { name: /^Release all in Backyard/ })
    );
    expect(screen.queryByTestId('release-all-backyard')).toBeNull();
    expect(
      within(screen.getByTestId('tended-plot')).queryByText(/Release all/)
    ).toBeNull();
  });

  test('a ready chrysalis opens from the tree, and blessings show', async () => {
    const { user } = meadow({
      plots: {
        cabbage: { unlocked: true, plants: 3, chrysalises: 40, readyIn: 0 },
      },
      events: { active: [{ id: 'fairyDust', remaining: 90, plot: 'cabbage' }] },
    });
    expect(screen.getByTestId('fairy-cabbage')).toHaveAccessibleDescription(
      /Fairy dust · 1m 30s left/
    );
    expect(screen.getByTestId('blessing-cabbage')).toHaveTextContent(
      'Hatching ×3 · 1m 30s'
    );
    // It hangs on the garden's tree, not on the plot.
    const tree = within(screen.getByTestId('chrysalis-tree'));
    await user.click(tree.getByTestId('chrysalis-ready-cabbage'));
    expect(screen.queryByTestId('chrysalis-ready-cabbage')).toBeNull();
    expect(screen.getByTestId('tree-tally')).toHaveTextContent('+8');
  });

  test('opening several in a row adds up in one counter', async () => {
    const { user } = meadow({
      plots: {
        cabbage: {
          unlocked: true,
          plants: 3,
          chrysalises: 40,
          ready: 2,
          readyIn: 0,
        },
      },
    });
    expect(
      screen.getByRole('button', {
        name: 'Open a ready Common Buckeye chrysalis (3 waiting)',
      })
    ).toBeInTheDocument();
    await user.click(screen.getByTestId('chrysalis-ready-cabbage'));
    await user.click(screen.getByTestId('chrysalis-ready-cabbage'));
    expect(screen.getAllByTestId('tree-tally')).toHaveLength(1);
    expect(screen.getByTestId('tree-tally')).toHaveTextContent('+16');
    expect(screen.getByTestId('chrysalis-ready-cabbage')).toBeInTheDocument();
  });

  test('the tree stands in front of the flowers', () => {
    meadow({ plots: two });
    const flowers = screen.getByTestId('garden-flowers');
    expect(
      flowers.compareDocumentPosition(screen.getByTestId('chrysalis-tree')) &
        Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  test('the cards look has no tree', () => {
    renderGame({ plots: two, settings: { gardenLook: 'cards' } });
    expect(screen.queryByTestId('chrysalis-tree')).toBeNull();
  });

  test('a new game shows overgrown patches and nothing to tend yet', () => {
    meadow();
    const patch = screen.getByTestId('plot-unlock-clover');
    expect(patch.querySelector('[data-plant="clover"]')).not.toBeNull();
    expect(patch).toHaveTextContent('Undiscovered');
    expect(patch).toHaveTextContent('Unlock the previous species first.');
    expect(screen.getByTestId('buy-item-cabbage')).toHaveTextContent('Unlock');
    expect(screen.getByTestId('buy-item-clover')).toHaveTextContent('Locked');
    expect(patch).not.toHaveTextContent(PLOTS.clover.butterfly);
    expect(screen.queryByTestId('tended-plot')).toBeNull();
    expect(screen.getByTestId('more-species')).toHaveTextContent('18 more');
  });
});
