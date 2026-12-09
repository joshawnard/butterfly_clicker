import React from 'react';

import { useGame } from '../useGame';
import { BANDS, PLOTS, PlotId } from '../game/config';
import { canAfford, caterpillarCap, seedCost } from '../game/selectors';
import BuyPlotButton from './BuyPlotButton';
import ButterflySprite from './ButterflySprite';
import CostLabel from './CostLabel';
import MoveKaleidoscopeButton from './MoveKaleidoscopeButton';
import PlantSeedButton from './PlantSeedButton';
import ProgressBar from './ProgressBar';

const Plot = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const { unlocked, seeds, plants, caterpillars, butterflies } =
    state.plots[plot];
  const def = PLOTS[plot];
  const host = def.hostPlant;
  const band = BANDS.find((b) => b.id === def.band)!;

  if (!unlocked) {
    return (
      <article className="plot plot-locked" data-testid={`plot-unlock-${plot}`}>
        <div className="plot-head">
          <ButterflySprite id={plot} pixel={1.5} className="silhouette" />
          <h3>{host}</h3>
          <span className={`band-badge band-${def.band}`}>{band.rarity}</span>
        </div>
        <BuyPlotButton plot={plot} />
      </article>
    );
  }

  const cap = caterpillarCap(state, plot);
  const maxed = plants > 0 && caterpillars >= cap;
  const cost = seedCost(state, plot);

  return (
    <article className="plot" data-testid={`unlocked-plot-section-${plot}`}>
      <div className="plot-head">
        <ButterflySprite id={plot} pixel={1.5} animate />
        <div className="plot-title">
          <h3>{host}</h3>
          <span className="species">{def.butterfly}</span>
        </div>
        <span className={`band-badge band-${def.band}`}>{band.rarity}</span>
      </div>

      <div className="plot-row">
        <span data-testid={`inventory-item-${plot}-seeds`}>Seeds: {seeds}</span>
        <button
          aria-label={`Buy ${host} seed`}
          className="btn-small"
          data-testid={`buy-item-${plot}.seeds`}
          disabled={!canAfford(state, cost)}
          onClick={() => dispatch({ type: 'BUY_SEED', plot })}
          type="button"
        >
          Buy seed <CostLabel cost={cost} />
        </button>
      </div>

      <PlantSeedButton plotName={plot} />

      <div className="plot-stat">
        <span>Plants: {plants}</span>
      </div>

      {plants > 0 && (
        <div className="plot-stat">
          <span>
            Caterpillars: {fmt(caterpillars)} / {fmt(cap)}
          </span>
          <ProgressBar
            value={caterpillars}
            max={cap}
            tone="var(--caterpillar)"
            label="Caterpillars"
          />
        </div>
      )}
      {maxed && (
        <p className="hint">Plant more {host} to get more caterpillars!</p>
      )}

      {butterflies >= 1 && (
        <div className="plot-stat">
          <span>Butterflies: {fmt(butterflies)}</span>
        </div>
      )}

      <MoveKaleidoscopeButton plot={plot} />
    </article>
  );
};

export default Plot;
