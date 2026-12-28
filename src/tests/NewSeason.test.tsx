import { screen, within } from '@testing-library/react';

import { PLOT_IDS, WONDER } from '../game/config';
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
    // The wonder still stands, with nobody to follow yet.
    expect(screen.getByTestId('wonder-sprite-sun')).toHaveAttribute(
      'data-built',
      '24'
    );
    await openTab(user, 'Progress');
    expect(screen.getByTestId('season-income')).toHaveTextContent(
      '1 season finished: garden income ×1.5'
    );
    expect(screen.getByTestId('season-gift-sun')).toHaveTextContent(
      /Yours forever.*Nectar Gatherers ×2.*Sunstone Spire: built/
    );
    expect(screen.getByTestId('season-gift-water')).toHaveTextContent(
      /Not earned yet.*Season reward/
    );
  });

  test('every wonder you have built stands in the garden', async () => {
    const { user } = renderGame({
      upgrades: ['shrine'],
      devotion: {
        deity: 'fungi',
        progress: WONDER.labor / 2,
        wondersBuilt: ['sun', 'water'],
      },
    });
    const built = screen
      .getAllByTestId('garden-wonder')
      .map((w) => within(w).getByTestId(/wonder-sprite/).dataset.built);
    expect(built).toEqual(['24', '24', '12']);
    // The record is on the Shrine page too.
    await openTab(user, 'Shrine');
    expect(screen.getByTestId('season-record')).toBeInTheDocument();
  });

  test('a past deity visits while you follow another', () => {
    renderGame({
      upgrades: ['shrine'],
      devotion: { deity: 'fungi' },
      seasons: { count: 1, blessings: ['sun'] },
      stats: { timePlayed: 5 },
    });
    expect(screen.getByTestId('garden-deity')).toBeInTheDocument();
    expect(screen.getByTestId('visiting-deity')).toHaveAccessibleDescription(
      /Aurelia has come to visit.*Nectar Gatherers ×2/
    );
  });

  test("a repeated deity's reward shows its level and what's next", async () => {
    const { user } = renderGame({
      upgrades: ['shrine'],
      seasons: { count: 2, blessings: ['sun', 'sun'] },
    });
    await openTab(user, 'Shrine');
    const record = screen.getByTestId('season-gift-sun');
    expect(record).toHaveTextContent(/Level 2.*\+75%.*Level 3:.*\+100%/);
    expect(screen.getByTestId('deity-sun')).toHaveTextContent(
      /kept forever: Garden income \+100%.*Grows to level 3/
    );
  });

  test('there is no record until there is something in it', async () => {
    const { user } = renderGame();
    await openTab(user, 'Progress');
    expect(screen.queryByTestId('season-record')).toBeNull();
  });
});
