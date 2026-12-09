import React from 'react';

import { useGame } from '../useGame';
import { BANDS } from '../game/config';
import { SPECIES } from '../game/species';
import ButterflySprite from './ButterflySprite';

/** One card per species: facts once you've attracted it, a silhouette before. */
const FieldGuide = () => {
  const { state } = useGame();
  const found = SPECIES.filter((s) => state.plots[s.id].unlocked).length;

  return (
    <section className="card field-guide" data-testid="field-guide">
      <h2 className="card-title">
        Field Guide ({found}/{SPECIES.length})
      </h2>
      <p className="hint">
        Real North American butterflies, from backyard regulars to some of the
        rarest insects on the continent.
      </p>
      <ul className="guide-grid">
        {SPECIES.map((s) => {
          const band = BANDS.find((b) => b.id === s.band)!;
          if (!state.plots[s.id].unlocked) {
            return (
              <li key={s.id} className="guide-card locked">
                <ButterflySprite id={s.id} pixel={2} className="silhouette" />
                <div>
                  <div className="guide-name">Undiscovered</div>
                  <small>{band.label} species</small>
                </div>
              </li>
            );
          }
          return (
            <li key={s.id} className="guide-card" data-testid={`guide-${s.id}`}>
              <ButterflySprite id={s.id} pixel={2} />
              <div>
                <div className="guide-name">
                  {s.butterfly}{' '}
                  <span className={`band-badge band-${s.band}`}>
                    {band.rarity}
                  </span>
                </div>
                <div className="guide-sci">{s.scientific}</div>
                <dl className="guide-facts">
                  <dt>Host plant</dt>
                  <dd>{s.hostPlant}</dd>
                  <dt>Range</dt>
                  <dd>{s.region}</dd>
                  <dt>Status</dt>
                  <dd>{s.status}</dd>
                </dl>
                <p className="guide-fact">{s.fact}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default FieldGuide;
