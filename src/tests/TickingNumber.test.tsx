import { act, render, screen } from '@testing-library/react';

import { GameProvider } from '../GameContext';
import TickingNumber from '../components/TickingNumber';

const show = (
  props: Partial<Parameters<typeof TickingNumber>[0]>,
  live = true
) =>
  render(
    <GameProvider initialState={{}} persist={false} autoTick={live}>
      <span data-testid="n">
        <TickingNumber
          value={100}
          rate={10}
          format={(n) => n.toFixed(1)}
          {...props}
        />
      </span>
    </GameProvider>
  );

describe('<TickingNumber />', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'performance'] });
  });
  afterEach(() => vi.useRealTimers());

  test('counts on between game ticks from the rate', () => {
    show({});
    expect(screen.getByTestId('n')).toHaveTextContent('100.0');
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByTestId('n')).toHaveTextContent(/^10[45]\.\d$/);
  });

  test('stops at the cap and never counts ahead more than a second', () => {
    show({ cap: 103 });
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByTestId('n')).toHaveTextContent('103.0');
    show({ rate: 1 });
    act(() => vi.advanceTimersByTime(5_000));
    expect(screen.getAllByTestId('n')[1]).toHaveTextContent('101.0');
  });

  test('stays put when the game loop is off', () => {
    show({}, false);
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByTestId('n')).toHaveTextContent('100.0');
  });
});
