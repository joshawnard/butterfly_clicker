import { screen, within } from '@testing-library/react';

import { openTab, renderGame } from './renderGame';

const plots = {
  milkweed: { unlocked: true, plants: 5, kaleidoscopes: 3, butterflies: 1e6 },
};

describe("the Monarch's journey", () => {
  test('opens with the Milkweed plot', () => {
    renderGame();
    expect(screen.queryByRole('tab', { name: /Journey/ })).toBeNull();
  });

  test('send them, and the first postcard comes', async () => {
    const { user } = renderGame({ plots });
    await openTab(user, 'Journey');
    expect(screen.queryByTestId('postcard-open')).toBeNull();
    await user.click(screen.getByRole('button', { name: /Ride the wind/ }));
    expect(screen.getByTestId('journey-status')).toHaveTextContent(
      /Flying to Minnesota.*2h/
    );
    expect(screen.getByTestId('postcard-open')).toHaveTextContent('Canada');
    expect(screen.getByTestId('postcard-income')).toHaveTextContent('+2%');
  });

  test('says when there are too few to send', async () => {
    const { user } = renderGame({
      plots: { milkweed: { ...plots.milkweed, butterflies: 2 } },
    });
    await openTab(user, 'Journey');
    expect(
      screen.getByRole('button', { name: /Ride the wind/ })
    ).toBeDisabled();
    expect(screen.getByText(/2 there now/)).toBeInTheDocument();
  });

  test('on arrival, shows what they sent, and old postcards can be read', async () => {
    const { user } = renderGame({
      plots,
      journey: {
        at: 2,
        sent: 900,
        postcards: ['canada', 'minnesota', 'iowa'],
        leg: { to: 3, way: 'feed', left: 0, total: 100, size: 300 },
      },
    });
    expect(screen.getByRole('tab', { name: /Journey/ })).toHaveTextContent('!');
    await openTab(user, 'Journey');
    await user.click(
      screen.getByRole('button', { name: 'See what they sent' })
    );
    const news = screen.getByTestId('journey-news');
    expect(news).toHaveTextContent('From Missouri');
    expect(within(news).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByTestId('postcard-missouri')).toBeInTheDocument();
    await user.click(screen.getByTestId('postcard-iowa'));
    expect(screen.getByTestId('postcard-open')).toHaveTextContent(
      'original prairie'
    );
    await openTab(user, 'Progress');
    expect(screen.getByTestId('season-postcards')).toHaveTextContent(
      /of 18, garden income/
    );
  });

  test('stays open in a new season, until Milkweed is back', async () => {
    const { user } = renderGame({ journey: { sent: 50, at: 4 } });
    await openTab(user, 'Journey');
    expect(
      screen.getByText(/Open the Milkweed plot again/)
    ).toBeInTheDocument();
  });
});
