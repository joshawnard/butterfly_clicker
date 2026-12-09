import React from 'react';

import { useGame } from '../useGame';
import { EVENTS, PLOTS, PLOT_IDS } from '../game/config';
import { formatDuration } from '../game/format';
import { gardenIncome } from '../game/selectors';

/** Most butterflies drawn in the scene; the list below has the real counts. */
const MAX_SPRITES = 24;

/** Deterministic spread so butterflies don't jump around on re-render. */
const spot = (i: number): React.CSSProperties => ({
  left: `${(i * 37 + 7) % 92}%`,
  top: `${(i * 53 + 11) % 70}%`,
  animationDelay: `${-((i * 0.7) % 6)}s`,
  animationDuration: `${5 + (i % 4)}s`,
});

const FlowerGarden = () => {
  const { state, fmt } = useGame();
  const groups = PLOT_IDS.filter((id) => state.plots[id].kaleidoscopes > 0);
  const total = groups.reduce((n, id) => n + state.plots[id].kaleidoscopes, 0);
  const sprites = Math.min(total, MAX_SPRITES);

  return (
    <section className="garden" data-testid="flower-garden">
      <div className="garden-scene">
        <div className="garden-head">
          <div>
            <h2>Flower Garden</h2>
            <div className="garden-income">
              Garden income <strong>{fmt(gardenIncome(state))}</strong>{' '}
              Crystalis/s
            </div>
          </div>
          <div className="garden-events">
            {state.events.active.map((e) => (
              <span key={e.id} className="badge">
                {EVENTS[e.id].label} · {formatDuration(e.remaining)}
              </span>
            ))}
          </div>
        </div>
        <div className="garden-sky" aria-hidden>
          {Array.from({ length: sprites }, (_, i) => (
            <span key={i} className="sprite" style={spot(i)}>
              🦋
            </span>
          ))}
        </div>
        <div className="garden-flowers" aria-hidden>
          🌸🌼🌷🌻🌸🌼🌷🌺🌼🌸🌷🌻🌼🌸🌷🌼
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="hint garden-empty">
          Raise butterflies in a plot, then release them here to earn Crystalis.
        </p>
      ) : (
        <ul className="garden-species">
          {groups.map((id) => (
            <li key={id}>
              <span className="species-name">{PLOTS[id].butterfly}</span>
              <span className="species-count">
                × {state.plots[id].kaleidoscopes}
              </span>
              <small>+{fmt(PLOTS[id].incomePerKaleidoscope)}/s each</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default FlowerGarden;
