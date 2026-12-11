import React from 'react';

import { useGame } from '../useGame';
import { BANDS, PLOTS, PlotId } from '../game/config';
import {
  canAfford,
  caterpillarCap,
  plotWaterUse,
  seedCost,
  waterPerPlant,
} from '../game/selectors';
import BuyPlotButton from './BuyPlotButton';
import ButterflySprite from './ButterflySprite';
import PlantSprite from './PlantSprite';
import CostLabel from './CostLabel';
import MoveKaleidoscopeButton from './MoveKaleidoscopeButton';
import PlantSeedButton from './PlantSeedButton';
import ProgressBar from './ProgressBar';

/** Plants draw a little larger than their butterflies (28px vs ~20px). */
const PLANT_PIXEL = 1.75;
const BUTTERFLY_PIXEL = 1.25;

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
          <PlantSprite id={plot} pixel={PLANT_PIXEL} />
          <div className="plot-title">
            <h3>{host}</h3>
            <span className="species species-unknown">
              <ButterflySprite
                id={plot}
                pixel={BUTTERFLY_PIXEL}
                className="silhouette"
              />
              Undiscovered
            </span>
          </div>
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
        <PlantSprite id={plot} pixel={PLANT_PIXEL} />
        <div className="plot-title">
          <h3>{host}</h3>
          <span className="species">
            <ButterflySprite id={plot} pixel={BUTTERFLY_PIXEL} animate />
            {def.butterfly}
          </span>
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

      <div className="plot-stat plot-stat-row">
        <span>Plants: {plants}</span>
        <span
          className="plot-water"
          data-testid={`plot-water-${plot}`}
          title={`Each ${host} plant drinks ${waterPerPlant(state, plot).toFixed(2)} water/s`}
        >
          💧 {plotWaterUse(state, plot).toFixed(plants > 0 ? 1 : 0)}/s
          <small> ({waterPerPlant(state, plot).toFixed(2)} each)</small>
        </span>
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
