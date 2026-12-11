import React from 'react';

import { useGame } from '../useGame';
import { BUFFS, EVENTS, PLOTS, PLOT_IDS } from '../game/config';
import { formatDuration } from '../game/format';
import { allocateSprites } from '../game/scene';
import { gardenIncome, speciesIncome } from '../game/selectors';
import ButterflySprite from './ButterflySprite';

/** Deterministic spread so butterflies don't jump around on re-render. */
const spot = (i: number): React.CSSProperties => ({
  left: `${(i * 37 + 7) % 92}%`,
  top: `${(i * 53 + 11) % 70}%`,
  animationDelay: `${-((i * 0.7) % 6)}s`,
  animationDuration: `${5 + (i % 4)}s`,
});

const Sighting = () => {
  const { state, dispatch } = useGame();
  const active = state.sighting.active;
  if (!active) return null;
  // The rarest species you've found shows up as the sighting.
  const sprite =
    [...PLOT_IDS].reverse().find((id) => state.plots[id].unlocked) ?? 'cabbage';
  return (
    <button
      aria-label="Rare sighting"
      className="sighting"
      onClick={() => dispatch({ type: 'CLICK_SIGHTING' })}
      style={{ left: `${active.x * 100}%`, top: `${active.y * 100}%` }}
      title="A rare butterfly! Click it before it flies away."
      type="button"
    >
      <ButterflySprite id={sprite} animate shimmer pixel={2.5} />
    </button>
  );
};

const FlowerGarden = () => {
  const { state, fmt, fmtRate } = useGame();
  const groups = PLOT_IDS.filter((id) => state.plots[id].kaleidoscopes > 0);
  const sprites = allocateSprites(
    groups.map((id) => [id, state.plots[id].kaleidoscopes])
  ).flatMap(([id, n]) => Array.from({ length: n }, () => id));

  return (
    <section className="garden" data-testid="flower-garden">
      <div className="garden-scene">
        <div className="garden-head">
          <div>
            <h2>Flower Garden</h2>
            <div className="garden-income">
              Garden income <strong>{fmtRate(gardenIncome(state))}</strong>{' '}
              Crystalis/s
            </div>
          </div>
          <div className="garden-events">
            {state.buffs.map((b) => (
              <span key={b.id} className="badge badge-buff">
                {BUFFS[b.id].label}: {BUFFS[b.id].description} ·{' '}
                {formatDuration(b.remaining)}
              </span>
            ))}
            {state.events.active.map((e) => (
              <span key={e.id} className="badge">
                {EVENTS[e.id].label} · {formatDuration(e.remaining)}
              </span>
            ))}
          </div>
        </div>
        <div className="garden-sky">
          <div aria-hidden>
            {sprites.map((id, i) => (
              <span key={i} className="sprite" style={spot(i)}>
                <ButterflySprite
                  id={id}
                  animate
                  pixel={1.5}
                  style={{ animationDelay: `${-((i * 0.13) % 0.5)}s` }}
                />
              </span>
            ))}
          </div>
          <Sighting />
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
            <li key={id} title={`${fmt(speciesIncome(state, id))} Crystalis/s`}>
              <ButterflySprite id={id} pixel={1} />
              <span className="species-name">{PLOTS[id].butterfly}</span>
              <span className="species-count">
                × {state.plots[id].kaleidoscopes}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default FlowerGarden;
