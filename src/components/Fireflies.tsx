import React from 'react';

const COUNT = 10;

/** Each keeps its own time and patch of the garden. */
const FLIES = Array.from({ length: COUNT }, (_, i) => ({
  left: `${(i * 61.8 + 3) % 97}%`,
  bottom: `${8 + ((i * 41) % 52)}%`,
  animationDuration: `${9 + (i % 5) * 2}s, ${3.1 + ((i * 7) % 6) * 0.6}s`,
  animationDelay: `${-i * 2.3}s, ${-i * 1.7}s`,
}));

/** Out among the flowers from dusk to dawn, brightest at night. */
const Fireflies = () => (
  <div className="fireflies" data-testid="fireflies" aria-hidden>
    {FLIES.map((style, i) => (
      <i key={i} style={style} />
    ))}
  </div>
);

export default React.memo(Fireflies);
