import { act, screen, within } from '@testing-library/react';

import { ACHIEVEMENT_IDS } from '../game/config';
import { SAVE_KEY, exportSave } from '../game/save';
import { makeState } from '../game/state';
import { amountOf, openTab, renderGame } from './renderGame';

const openSettings = async (user: ReturnType<typeof renderGame>['user']) => {
  await openTab(user, 'Settings');
  return screen.getByTestId('settings');
};

describe('<Settings />', () => {
  test('hard reset asks for confirmation first', async () => {
    const { user } = renderGame({ resources: { crystalis: 500 } });
    const settings = await openSettings(user);

    await user.click(
      within(settings).getByRole('button', { name: 'Hard reset' })
    );
    expect(screen.getByRole('alertdialog')).toHaveTextContent(
      "can't be undone"
    );

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(amountOf('crystalis')).toHaveTextContent(/^500$/);

    await user.click(
      within(settings).getByRole('button', { name: 'Hard reset' })
    );
    await user.click(
      screen.getByRole('button', { name: 'Yes, delete everything' })
    );
    expect(amountOf('crystalis')).toHaveTextContent(/^0$/);
  });

  test('import loads an exported save; garbage shows an error', async () => {
    const { user } = renderGame();
    const settings = await openSettings(user);
    const input = within(settings).getByLabelText('Save to import');
    const importButton = within(settings).getByRole('button', {
      name: 'Import save',
    });

    await user.type(input, 'garbage');
    await user.click(importButton);
    expect(settings).toHaveTextContent(
      "doesn't look like a Butterfly Garden save"
    );

    await user.clear(input);
    await user.click(input);
    await user.paste(exportSave(makeState({ resources: { crystalis: 777 } })));
    await user.click(importButton);
    expect(amountOf('crystalis')).toHaveTextContent(/^777$/);
  });

  test('export produces a code', async () => {
    const { user } = renderGame();
    const settings = await openSettings(user);
    await user.click(
      within(settings).getByRole('button', { name: 'Export save' })
    );
    expect(
      (within(settings).getByLabelText('Exported save') as HTMLTextAreaElement)
        .value
    ).toMatch(/^[A-Za-z0-9+/=]+$/);
  });

  test('number format setting', async () => {
    const { user } = renderGame({
      resources: { crystalis: 12_345_678, fertilizer: 12_345 },
      buildings: { crystalVault: 20, compostBin: 30 },
    });
    expect(amountOf('crystalis')).toHaveTextContent(/^12\.345 million$/);
    expect(amountOf('fertilizer')).toHaveTextContent(/^12\.3K$/);
    const settings = await openSettings(user);
    await user.selectOptions(
      within(settings).getByRole('combobox', { name: /Numbers/ }),
      'full'
    );
    expect(amountOf('crystalis')).toHaveTextContent(/^12,345,678$/);
    expect(amountOf('fertilizer')).toHaveTextContent(/^12,345$/);
  });

  test('the theme setting picks light or dark, or follows the device', async () => {
    const { user } = renderGame();
    expect(document.documentElement.dataset.theme).toBeUndefined();
    const settings = await openSettings(user);
    const select = within(settings).getByRole('combobox', { name: /Theme/ });
    await user.selectOptions(select, 'dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    await user.selectOptions(select, 'light');
    expect(document.documentElement.dataset.theme).toBe('light');
    await user.selectOptions(select, 'auto');
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  test('the font setting changes the lettering', async () => {
    const { user } = renderGame();
    expect(document.documentElement.dataset.font).toBe('nunito');
    const settings = await openSettings(user);
    await user.selectOptions(
      within(settings).getByRole('combobox', { name: /Font/ }),
      'pixel'
    );
    expect(document.documentElement.dataset.font).toBe('pixel');
  });

  test('text size scales the root font and defaults to compact', async () => {
    const { user } = renderGame();
    expect(document.documentElement.style.fontSize).toBe('81.25%');
    const settings = await openSettings(user);
    await user.selectOptions(
      within(settings).getByRole('combobox', { name: /Text size/ }),
      'xlarge'
    );
    expect(document.documentElement.style.fontSize).toBe('125%');
    expect(document.documentElement.dataset.textSize).toBe('xlarge');
  });

  test('a saved text size is applied on load', () => {
    renderGame({ settings: { textSize: 'large' } });
    expect(document.documentElement.style.fontSize).toBe('106.25%');
  });
});

describe('journal, toasts and offline summary', () => {
  test('warnings from the game appear in the journal and a toast', async () => {
    const { user } = renderGame({
      resources: { water: 0 },
      plots: { cabbage: { unlocked: true, plants: 3 } },
    });
    expect(screen.getByTestId('journal')).toHaveTextContent(
      'Nothing has happened yet.'
    );

    await user.click(screen.getByText('Dev tools'));
    await user.click(screen.getByRole('button', { name: 'Skip 10 minutes' }));

    const journal = screen.getByTestId('journal');
    expect(journal).toHaveTextContent('Your plots are dry');
    // The toast shows the newest entry (skipping 10 minutes may also roll an event).
    const newest = within(journal).getAllByRole('listitem')[0];
    expect(screen.getByRole('status')).toHaveTextContent(newest.textContent!);
  });

  test('achievements appear in the journal', async () => {
    const { user } = renderGame({ stats: { clicks: 99 } });
    await user.click(screen.getByRole('button', { name: 'Gather Nectar' }));
    expect(screen.getByTestId('journal')).toHaveTextContent(
      'Achievement: Clicker'
    );
    expect(screen.getByRole('status')).toHaveTextContent(
      'Achievement: Clicker'
    );
    const total = ACHIEVEMENT_IDS.length;
    expect(screen.getByRole('tab', { name: /Progress/ })).toHaveTextContent(
      `1/${total}`
    );
    await openTab(user, 'Progress');
    expect(screen.getByTestId('achievements')).toHaveTextContent(
      `Achievements (1/${total})`
    );
  });

  test('the offline summary shows once and can be dismissed', async () => {
    const { user } = renderGame({
      offlineSummary: {
        seconds: 7384,
        gained: { crystalis: 1234 },
        butterfliesHatched: 56,
      },
    });
    const banner = screen.getByRole('dialog', { name: 'While you were away' });
    expect(banner).toHaveTextContent('2h 3m');
    expect(banner).toHaveTextContent('+1,234 Nectar');
    expect(banner).toHaveTextContent('56 butterflies hatched');
    await user.click(within(banner).getByRole('button', { name: 'Nice' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('the offline summary tells you chrysalises overwintered', () => {
    renderGame({
      offlineSummary: {
        seconds: 3600,
        gained: {},
        butterfliesHatched: 400,
        overwintered: 380,
      },
    });
    expect(screen.getByTestId('offline-overwintered')).toHaveTextContent(
      '380 overwintered chrysalises opened together: Mass Emergence!'
    );
  });
});

describe('autosave', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
  });
  afterEach(() => vi.useRealTimers());

  test('saves every 10 seconds when persisting', async () => {
    renderGame({ resources: { crystalis: 42 } }, { persist: true });
    expect(localStorage.getItem(SAVE_KEY)).toBeNull();
    await act(async () => {
      vi.advanceTimersByTime(10_000);
    });
    expect(
      JSON.parse(localStorage.getItem(SAVE_KEY)!).resources.crystalis
    ).toBe(42);
  });

  test('saves when the tab is hidden', async () => {
    renderGame({ resources: { crystalis: 7 } }, { persist: true });
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'hidden',
    });
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(
      JSON.parse(localStorage.getItem(SAVE_KEY)!).resources.crystalis
    ).toBe(7);
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => 'visible',
    });
  });

  test('tests and fixtures never touch storage by default', async () => {
    renderGame({ resources: { crystalis: 5 } });
    await act(async () => {
      vi.advanceTimersByTime(20_000);
    });
    expect(localStorage.getItem(SAVE_KEY)).toBeNull();
  });
});
