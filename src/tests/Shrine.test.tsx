import { screen, within } from '@testing-library/react';

import { UPGRADES, WONDER } from '../game/config';
import { phaseStart } from '../game/daynight';
import { DEITY_IDS } from '../game/deities';
import { openTab, renderGame } from './renderGame';

const RICH = {
  crystalis: 1e15,
  water: 400,
  fertilizer: 400,
  mushrooms: 150,
  prisms: 100,
  clayPots: 100,
  richLoam: 100,
};

const withShrine = {
  upgrades: ['gnomeVillage' as const, 'shrine' as const],
  plots: { cabbage: { unlocked: true } },
  buildings: { gnomeHut: 4 },
  population: 10,
  resources: RICH,
};

describe('the Shrine tab', () => {
  test('appears once you raise a shrine', () => {
    renderGame({ upgrades: ['gnomeVillage'] });
    expect(screen.queryByRole('tab', { name: /Shrine/ })).toBeNull();
  });

  test('shows four deities, each needing a second click to follow', async () => {
    const { user } = renderGame(withShrine);
    expect(screen.getByRole('tab', { name: /Shrine/ })).toHaveTextContent('!');
    await openTab(user, 'Shrine');
    for (const id of DEITY_IDS) {
      expect(screen.getByTestId(`deity-${id}`)).toBeInTheDocument();
    }
    await user.click(screen.getByTestId('follow-earth'));
    // Asking, not yet chosen; Cancel goes back.
    expect(screen.getByTestId('shrine-choose')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByTestId('follow-earth-confirm')).toBeNull();

    await user.click(screen.getByTestId('follow-earth'));
    await user.click(screen.getByTestId('follow-earth-confirm'));
    expect(screen.getByTestId('shrine')).toHaveTextContent(
      'Old Mother Loam, the Great Earthworm'
    );
    expect(screen.getByTestId('blessing')).toHaveTextContent('Composters +50%');
    expect(screen.getByTestId('wonder')).toHaveTextContent(
      'Great Wormery Mound'
    );
    expect(screen.getByTestId('wonder-eta')).toHaveTextContent(
      'Assign Wonder Builders'
    );
  });

  test('your deity appears in the garden and says what they do', () => {
    renderGame({
      ...withShrine,
      devotion: { deity: 'water' },
      events: { active: [{ id: 'risingSpring', remaining: 90 }] },
    });
    const rillwen = screen.getByRole('button', {
      name: 'Rillwen, the Rain Heron',
    });
    expect(rillwen).toHaveClass('is-active');
    expect(rillwen).toHaveAccessibleDescription(/Rising Spring · 1m 30s left/);
  });

  test('the wonder rises on the horizon as builders raise it', () => {
    renderGame({
      ...withShrine,
      devotion: { deity: 'sun', progress: WONDER.labor / 2 },
    });
    const horizon = screen.getByTestId('garden-wonder');
    expect(within(horizon).getByTestId('wonder-sprite-sun')).toHaveAttribute(
      'data-built',
      '12'
    );
  });

  test('gnomes tend the flowers by day and fireflies come out at night', () => {
    const { unmount } = renderGame({
      ...withShrine,
      clock: phaseStart('day') + 5,
    });
    expect(screen.getAllByTestId('garden-gnome')).toHaveLength(1);
    expect(screen.queryByTestId('fireflies')).toBeNull();
    expect(screen.queryByTestId('garden-wonder')).toBeNull();
    unmount();
    renderGame({ ...withShrine, clock: phaseStart('night') + 5 });
    expect(screen.queryAllByTestId('garden-gnome')).toHaveLength(0);
    expect(screen.getByTestId('fireflies')).toBeInTheDocument();
  });

  test('the garden has no deity until you follow one', () => {
    renderGame(withShrine);
    expect(screen.queryByTestId('garden-deity')).toBeNull();
  });

  test('builders can be assigned from the wonder card', async () => {
    const { user } = renderGame({ ...withShrine, devotion: { deity: 'sun' } });
    await openTab(user, 'Shrine');
    const wonder = screen.getByTestId('wonder');
    await user.click(
      within(wonder).getByRole('button', { name: 'Add Wonder Builder' })
    );
    expect(within(wonder).getByTestId('job-builder')).toHaveTextContent('1');
    expect(screen.getByTestId('wonder-eta')).toHaveTextContent(/labor\/s/);
    expect(screen.getByTestId('wonder-material-prisms')).toHaveTextContent(
      '0 / 2,000 Amber'
    );
    expect(
      within(screen.getByTestId('wonder')).getByTestId('wonder-sprite-sun')
    ).toHaveAttribute('data-built', '0');
  });

  test('a stalled wonder says what it is waiting for', async () => {
    const { user } = renderGame({
      ...withShrine,
      devotion: {
        deity: 'water',
        progress: WONDER.labor / 2,
        stalled: 'clayPots',
      },
    });
    await openTab(user, 'Shrine');
    expect(screen.getByTestId('wonder-stalled')).toHaveTextContent(
      'Waiting for 🏺 Terra Cotta Pots'
    );
    expect(screen.getByTestId('wonder-progress')).toHaveTextContent(
      '50.0% built'
    );
    expect(
      within(screen.getByTestId('wonder')).getByTestId('wonder-sprite-water')
    ).toHaveAttribute('data-built', '12');
  });

  test('a finished wonder offers its gift', async () => {
    const { user } = renderGame({
      ...withShrine,
      devotion: {
        deity: 'fungi',
        progress: WONDER.labor,
        complete: true,
        wondersBuilt: ['fungi'],
      },
    });
    expect(screen.getByRole('tab', { name: /Shrine/ })).toHaveTextContent('!');
    await openTab(user, 'Shrine');
    expect(screen.getByTestId('wonder-progress')).toHaveTextContent(
      'Complete!'
    );
    expect(
      within(screen.getByTestId('wonder')).getByTestId('wonder-sprite-fungi')
    ).toHaveClass('complete');
    await user.click(screen.getByTestId('buy-upgrade-wonder.fungi'));
    expect(screen.getByTestId('wonder-gift')).toHaveTextContent('Received');
    expect(screen.getByRole('tab', { name: /Shrine/ })).not.toHaveTextContent(
      '!'
    );
  });

  test('offerings wait for the wonder', async () => {
    const { user } = renderGame({
      ...withShrine,
      devotion: { deity: 'fungi' },
    });
    await openTab(user, 'Shrine');
    expect(screen.getByTestId('devotion-locked')).toHaveTextContent(
      'Finish the Fairy Ring Cathedral'
    );
    expect(screen.queryByTestId('make-offering')).toBeNull();
  });

  test('offerings raise devotion, and level 10 unlocks an upgrade', async () => {
    const { user } = renderGame({
      ...withShrine,
      resources: { ...RICH, crystalis: 1e30, mushrooms: 20_000 },
      buildings: { gnomeHut: 4, mushroomBasket: 100 },
      devotion: { deity: 'fungi', complete: true, level: 9 },
    });
    await openTab(user, 'Shrine');
    const devotion = screen.getByTestId('devotion');
    expect(screen.getByTestId('devotion-level')).toHaveTextContent(
      'Curious Visitor · 9/100'
    );
    await user.click(screen.getByTestId('make-offering'));
    expect(screen.getByTestId('devotion-level')).toHaveTextContent(
      'Occasional Offerer · 10/100'
    );
    expect(screen.getByTestId('devotion-unlock-10')).toHaveClass('unlocked');
    expect(
      within(devotion).getByText('Mushroom Hat Parade')
    ).toBeInTheDocument();
    expect(devotion).toHaveTextContent('more for the truly devoted');
    // Granted on the spot: ticked here, and nothing to buy.
    expect(screen.getByTestId('devotion-unlock-10')).toHaveTextContent('✓');
    expect(screen.getByTestId('journal')).toHaveTextContent(
      'Sporrick grants Mushroom Hat Parade'
    );
    await openTab(user, 'Upgrades');
    expect(
      screen.queryByRole('button', { name: /Mushroom Hat Parade/ })
    ).toBeNull();
  });

  test('renouncing asks first, then empties the shrine', async () => {
    const { user } = renderGame({ ...withShrine, devotion: { deity: 'sun' } });
    await openTab(user, 'Shrine');
    expect(screen.getByTestId('renounce')).toHaveTextContent(/not returned/);
    await user.click(screen.getByTestId('renounce-deity'));
    expect(screen.getByTestId('shrine')).toBeInTheDocument();
    await user.click(screen.getByTestId('renounce-deity-confirm'));
    expect(screen.getByTestId('shrine-choose')).toBeInTheDocument();
  });

  test("renouncing is disabled when you can't pay", async () => {
    const { user } = renderGame({
      ...withShrine,
      resources: { ...RICH, crystalis: UPGRADES.shrine.cost.crystalis! },
      devotion: { deity: 'sun' },
    });
    await openTab(user, 'Shrine');
    expect(screen.getByTestId('renounce-deity')).toBeDisabled();
  });
});
