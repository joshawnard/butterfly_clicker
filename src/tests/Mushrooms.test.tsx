import { screen, within } from '@testing-library/react';

import { BASE_RESOURCE_IDS } from '../game/config';
import { openTab, renderGame } from './renderGame';

const village = {
  upgrades: ['gnomeVillage' as const],
  plots: { cabbage: { unlocked: true } },
  buildings: { gnomeHut: 1 },
};

describe('mushrooms in the Gather panel', () => {
  test('a card under Water, from the start', async () => {
    const { user } = renderGame();
    const cards = within(screen.getByTestId('resource-bar'))
      .getAllByTestId(/^resource-/)
      .map((el) => el.dataset.testid);
    expect(cards).toEqual(
      BASE_RESOURCE_IDS.slice(1).map((id) => `resource-${id}`)
    );
    expect(cards.indexOf('resource-mushrooms')).toBe(
      cards.indexOf('resource-water') + 1
    );
    await user.click(screen.getByRole('button', { name: 'Forage Mushrooms' }));
    expect(screen.getByTestId('amount-mushrooms')).toHaveTextContent(/^11$/);
  });
});

describe('gather card rates', () => {
  test('every card shows its rate, rising in green and falling in red', () => {
    renderGame({
      resources: { water: 100 },
      plots: { cabbage: { unlocked: true, plants: 5 } },
    });
    // Nectar's card has its own wording.
    for (const id of BASE_RESOURCE_IDS.slice(1)) {
      expect(screen.getByTestId(`rate-${id}`)).toHaveTextContent(/\/s$/);
    }
    // Five plants drink water and nothing fetches it.
    expect(screen.getByTestId('rate-water')).toHaveClass('down');
    expect(screen.getByTestId('rate-water')).toHaveTextContent('-0.4/s');
    expect(screen.getByTestId('rate-fertilizer')).not.toHaveClass('up');
    expect(screen.getByTestId('rate-fertilizer')).not.toHaveClass('down');
  });
});

describe('feeding the village', () => {
  test('Foragers can be assigned and show in the food balance', async () => {
    const { user } = renderGame({
      ...village,
      population: 4,
      resources: { mushrooms: 100 },
    });
    await openTab(user, 'Village');
    const panel = screen.getByTestId('gnomes');
    expect(within(panel).getByTestId('food-balance')).toHaveTextContent(
      '-0.8 🍄/s'
    );
    await user.click(screen.getByRole('button', { name: 'Add Forager' }));
    expect(within(panel).getByTestId('job-forager')).toHaveTextContent('1');
    // Grumbling idle gnomes slow the lone Forager, but it helps.
    expect(within(panel).getByTestId('food-balance')).toHaveTextContent(
      '-0.5 🍄/s'
    );
  });

  test('hiring shows its Mushroom cost', async () => {
    const { user } = renderGame({
      ...village,
      resources: { crystalis: 1000, mushrooms: 5 },
    });
    await openTab(user, 'Village');
    const panel = screen.getByTestId('gnomes');
    expect(panel).toHaveTextContent('🍄');
    expect(
      within(panel).getByRole('button', { name: 'Hire Gnome' })
    ).toBeDisabled();
  });

  test('hungry gnomes show a warning and a journal line', async () => {
    const { user } = renderGame({
      ...village,
      population: 2,
      resources: { mushrooms: 0 },
      hunger: { starving: true, seconds: 3, leaveTimer: 0 },
      log: [
        {
          id: 1,
          kind: 'warning',
          text: 'Your gnomes are hungry! Gather mushrooms or assign Foragers.',
        },
      ],
      logSeq: 1,
    });
    expect(
      screen.getByText(/Your gnomes are hungry! Gather/)
    ).toBeInTheDocument();
    await openTab(user, 'Village');
    expect(screen.getByTestId('hunger-warning')).toBeInTheDocument();
  });
});

describe('<MushroomGarden />', () => {
  test('hidden until the first kind is grown', async () => {
    const { user } = renderGame(village);
    await openTab(user, 'Village');
    expect(screen.queryByTestId('mushroom-garden')).not.toBeInTheDocument();
  });

  test('a sprite for every kind grown, with its field-guide text', async () => {
    const { user } = renderGame({
      ...village,
      upgrades: ['gnomeVillage', 'mushroom.oyster', 'mushroom.shaggyMane'],
      population: 3,
      jobs: { forager: 3 },
      resources: { mushrooms: 100 },
    });
    await openTab(user, 'Village');
    const garden = screen.getByTestId('mushroom-garden');
    const drawn = [
      ...screen
        .getByTestId('village-scene')
        .querySelectorAll('[data-mushroom]'),
    ].map((el) => el.getAttribute('data-mushroom'));
    expect(new Set(drawn)).toEqual(new Set(['oyster', 'shaggyMane']));
    expect(drawn).toHaveLength(2 + 3);
    expect(within(garden).getByTestId('mushroom-kind-oyster')).toHaveAttribute(
      'title',
      expect.stringMatching(/Pleurotus ostreatus/)
    );
    expect(within(garden).getByTestId('mushroom-balance')).toHaveTextContent(
      '+'
    );
    expect(
      within(garden).queryByTestId('hungry-badge')
    ).not.toBeInTheDocument();
  });

  test('mushroom kinds have their own group in the store', async () => {
    const { user } = renderGame({
      ...village,
      resources: { crystalis: 5000, mushrooms: 100 },
    });
    await openTab(user, 'Upgrades');
    expect(
      screen.getByRole('heading', { name: /Mushroom kinds/ })
    ).toBeInTheDocument();
    expect(
      screen
        .getByTestId('upgrade-mushroom.oyster')
        .querySelector('[data-mushroom=oyster]')
    ).toBeInTheDocument();
    expect(screen.getByTestId('upgrade-mushroom.oyster')).toHaveTextContent(
      'Oyster Mushrooms'
    );
  });
});
