import React from 'react';

import { useGame } from '../useGame';
import { EVENTS, PLOTS, PLOT_IDS } from '../game/config';
import { formatDuration } from '../game/format';
import { gardenIncome } from '../game/selectors';

/** Past this many groups, show a count instead of one emoji per group. */
const MAX_ICONS = 30;

const FlowerGarden = () => {
  const { state, fmt } = useGame();
  const groups = PLOT_IDS.filter((id) => state.plots[id].kaleidoscopes > 0);

  return (
    <section className="garden" data-testid="flower-garden">
      <h2>Flower Garden</h2>
      <div>
        Garden income: {fmt(gardenIncome(state))} Crystalis/s
        {state.events.active.map((e) => (
          <span key={e.id} className="badge">
            {EVENTS[e.id].label}: {formatDuration(e.remaining)}
          </span>
        ))}
      </div>

      <div className="garden-row">
        {groups.length === 0 && (
          <small className="hint">
            Raise butterflies in a plot, then move them here to earn Crystalis.
          </small>
        )}
        {groups.map((id) => {
          const count = state.plots[id].kaleidoscopes;
          return (
            <div key={id} className="garden-group">
              <h3>{PLOTS[id].butterfly}</h3>
              {count <= MAX_ICONS ? (
                <span aria-label={`${count} groups`}>{'🦋'.repeat(count)}</span>
              ) : (
                <span>🦋 × {count}</span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FlowerGarden;
