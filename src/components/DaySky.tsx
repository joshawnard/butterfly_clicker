import React from 'react';

import { useGame } from '../useGame';
import { crossing } from '../game/daynight';
import { CLOUDS, MOON } from '../game/scenerySprites';
import SpriteImg from './SpriteImg';

const STARS = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 61.8 + 4) % 100}%`,
  top: `${(i * 37.3 + 3) % 72}%`,
  opacity: 0.45 + ((i * 7) % 5) * 0.13,
}));

/** Still stars, so the night is restful. They fade in with it. */
const Stars = React.memo(function Stars() {
  return (
    <div className="stars">
      {STARS.map((style, i) => (
        <i key={i} style={style} />
      ))}
    </div>
  );
});

/** A few, high and slow; each starts partway across. */
const DRIFTING = [
  { shape: 1, top: 2, seconds: 210, start: 0.12, pixel: 2.5 },
  { shape: 0, top: 26, seconds: 270, start: 0.38, pixel: 2 },
  { shape: 2, top: 10, seconds: 240, start: 0.6, pixel: 2 },
  { shape: 0, top: 6, seconds: 225, start: 0.84, pixel: 2.5 },
];

const Clouds = React.memo(function Clouds() {
  return (
    <div className="clouds" data-testid="clouds">
      {DRIFTING.map(({ shape, top, seconds, start, pixel }, i) => (
        <span
          key={i}
          className="cloud"
          style={{
            top: `${top}%`,
            animationDuration: `${seconds}s`,
            animationDelay: `${-seconds * start}s`,
          }}
        >
          <SpriteImg def={CLOUDS[shape]} pixel={pixel} />
        </span>
      ))}
    </div>
  );
});

/** Up from one side, highest in the middle, and down behind the flowers. */
const arc = (through: number): React.CSSProperties => ({
  left: `${(4 + 92 * through).toFixed(2)}%`,
  top: `${(64 - 56 * Math.sin(Math.PI * through)).toFixed(2)}%`,
  opacity: Math.min(1, through * 45, (1 - through) * 45),
});

/** The sun, moon and stars behind the butterflies. */
const DaySky = () => {
  const { state } = useGame();
  const sunAt = crossing('sun', state.clock);
  const moonAt = crossing('moon', state.clock);
  return (
    <div className="day-sky" aria-hidden>
      <div className="twilight" />
      <div className="garden-sky day-lights">
        <Stars />
        {sunAt !== null && (
          <span className="sun" data-testid="sun" style={arc(sunAt)} />
        )}
        {moonAt !== null && (
          <span className="moon" data-testid="moon" style={arc(moonAt)}>
            <SpriteImg def={MOON} pixel={2.5} />
          </span>
        )}
        <Clouds />
      </div>
    </div>
  );
};

export default DaySky;
