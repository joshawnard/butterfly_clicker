import { useEffect, useState } from 'react';

import { useGame } from '../useGame';

interface Props {
  value: number;
  /** Per second, in game time. */
  rate: number;
  /** Never count past this. */
  cap?: number;
  format: (value: number) => string;
}

/** Longest stretch to count ahead without a fresh value from the game. */
const MAX_AHEAD_SEC = 1;

/**
 * A total that counts on every frame between game ticks, from the latest
 * value and its rate, so it moves smoothly instead of in steps. The game
 * only updates a few times a second; each new value restarts the count.
 */
const TickingNumber = ({ value, rate, cap = Infinity, format }: Props) => {
  const { liveSpeed } = useGame();
  // Seconds counted ahead, and the value they were counted from.
  const [ahead, setAhead] = useState({ from: value, sec: 0 });

  useEffect(() => {
    if (liveSpeed === 0 || rate === 0) return;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const sec = Math.min(MAX_AHEAD_SEC, (now - start) / 1000);
      setAhead({ from: value, sec });
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, rate, liveSpeed]);

  const sec = ahead.from === value && liveSpeed > 0 ? ahead.sec : 0;
  // Stock already above the cap (from before a cap shrank) stays as is.
  const upper = Math.max(cap, value);
  const shown = Math.max(0, Math.min(upper, value + rate * liveSpeed * sec));
  return <>{format(shown)}</>;
};

export default TickingNumber;
