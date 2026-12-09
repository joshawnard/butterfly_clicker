import React from 'react';

import { useGame } from '../useGame';
import { BANDS, PLOTS, PLOT_IDS, PlotId } from '../game/config';
import Plot from './Plot';

/** Locked species shown ahead of you; the rest stay a mystery. */
export const LOCKED_PREVIEW = 2;

const Plots = () => {
  const { state } = useGame();
  const locked = PLOT_IDS.filter((id) => !state.plots[id].unlocked);
  const preview = new Set<PlotId>(locked.slice(0, LOCKED_PREVIEW));
  const visible = PLOT_IDS.filter(
    (id) => state.plots[id].unlocked || preview.has(id)
  );
  const hidden = PLOT_IDS.length - visible.length;

  return (
    <section className="plots" data-testid="plots">
      {state.dry && (
        <p className="alert" role="alert">
          💧 The plots are dry, so caterpillars have stopped growing.
        </p>
      )}
      {BANDS.map((band) => {
        const inBand = visible.filter((id) => PLOTS[id].band === band.id);
        if (inBand.length === 0) return null;
        const found = PLOT_IDS.filter(
          (id) => PLOTS[id].band === band.id && state.plots[id].unlocked
        ).length;
        return (
          <div
            key={band.id}
            className={`band band-${band.id}`}
            data-testid={`band-${band.id}`}
          >
            <h3 className="band-head">
              {band.label}
              <span className="band-rarity">{band.rarity}</span>
              <span className="band-count">{found}/4 found</span>
            </h3>
            <div className="plots-grid">
              {inBand.map((id) => (
                <Plot key={id} plot={id} />
              ))}
            </div>
          </div>
        );
      })}
      {hidden > 0 && (
        <p className="hint more-species" data-testid="more-species">
          🔍 {hidden} more species to discover
        </p>
      )}
    </section>
  );
};

export default Plots;
