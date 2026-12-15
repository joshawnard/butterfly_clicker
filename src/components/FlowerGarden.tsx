import React from 'react';

import { useGame } from '../useGame';
import { BUFFS, EVENTS, PLOTS, PLOT_IDS, PlotId } from '../game/config';
import { formatDuration, formatSmallRate } from '../game/format';
import {
  MAX_SCENE,
  MAX_SPRITES,
  allocateSprites,
  sceneCount,
} from '../game/scene';
import {
  gardenIncome,
  gardenRoom,
  speciesIncome,
  totalButterflyRate,
} from '../game/selectors';
import ButterflySprite from './ButterflySprite';
import GardenSwarm from './GardenSwarm';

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
  const counts: [PlotId, number][] = groups.map((id) => [
    id,
    state.plots[id].kaleidoscopes,
  ]);
  const spread = (slots: [PlotId, number][]) =>
    slots.flatMap(([id, n]) => Array.from({ length: n }, () => id));
  const sprites = spread(allocateSprites(counts));
  const total = counts.reduce((n, [, c]) => n + c, 0);
  const swarmSize = sceneCount(total) - MAX_SPRITES;
  const room = gardenRoom(state);
  // Only changes when releases change, so the swarm keeps flying smoothly.
  const swarmKey =
    swarmSize > 0 ? spread(allocateSprites(counts, swarmSize)).join(',') : '';

  return (
    <section className="garden" data-testid="flower-garden">
      <div
        className="garden-scene"
        style={
          {
            '--fill': Math.max(0, swarmSize) / (MAX_SCENE - MAX_SPRITES),
          } as React.CSSProperties
        }
      >
        <div className="garden-head">
          <div>
            <h2>Flower Garden</h2>
            <div className="garden-income">
              Garden income <strong>{fmtRate(gardenIncome(state))}</strong>{' '}
              Nectar/s
              <span
                className={`garden-room${total > room ? ' over' : ''}`}
                data-testid="garden-room"
                title="Butterfly groups in the garden, and the room it has"
              >
                {' · '}
                {fmt(total)} / {fmt(room)} groups
              </span>
              <span className="garden-hatching" data-testid="garden-hatching">
                {' · '}Hatching{' '}
                <strong>
                  {formatSmallRate(
                    totalButterflyRate(state),
                    state.settings.numberFormat
                  )}
                </strong>{' '}
                🦋/s
              </span>
            </div>
          </div>
          <div className="garden-events">
            {total > room && (
              <span
                className="badge badge-crowded"
                data-testid="garden-crowded"
                title="Groups past the garden's room earn half. Expand the garden in Upgrades."
              >
                Crowded: {fmt(total - room)} groups earn half
              </span>
            )}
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
          {swarmKey && <GardenSwarm ids={swarmKey} />}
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
          Raise butterflies in a plot, then release them here to earn Nectar.
        </p>
      ) : (
        <ul className="garden-species">
          {groups.map((id) => (
            <li
              key={id}
              data-testid={`garden-species-${id}`}
              title={`${PLOTS[id].butterfly}: ${fmt(speciesIncome(state, id))} Nectar/s`}
            >
              <ButterflySprite id={id} pixel={1} />
              <span className="sr-only">{PLOTS[id].butterfly}</span>
              <span className="species-count">
                ×{state.plots[id].kaleidoscopes}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default FlowerGarden;
