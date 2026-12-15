import React from 'react';

import { useGame } from '../useGame';
import { BANDS, PLOTS, PlotId } from '../game/config';
import { formatSmallRate } from '../game/format';
import {
  caterpillarSprites,
  caterpillarsShown,
} from '../game/caterpillarSprites';
import {
  butterflyRate,
  canAfford,
  caterpillarCap,
  plotWaterUse,
  seedCost,
  waterPerPlant,
} from '../game/selectors';
import BuyPlotButton from './BuyPlotButton';
import ButterflySprite from './ButterflySprite';
import CaterpillarSprite from './CaterpillarSprite';
import ChrysalisRow from './ChrysalisRow';
import PlantSprite from './PlantSprite';
import CostLabel from './CostLabel';
import MoveKaleidoscopeButton from './MoveKaleidoscopeButton';
import PlantSeedButton from './PlantSeedButton';

/** Which instar each caterpillar on a plot is drawn as: a mix of sizes. */
const INSTAR_PATTERN = [2, 0, 1, 2, 1, 0, 2, 1];

/** Plants draw a little larger than their butterflies (28px vs ~20px). */
const PLANT_PIXEL = 1.75;
const BUTTERFLY_PIXEL = 1.25;

const Plot = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const numberFormat = state.settings.numberFormat;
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
  const shown = caterpillarsShown(caterpillars, cap, plants);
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
          <div
            className="caterpillar-patch"
            data-testid={`caterpillars-${plot}`}
            data-shown={shown}
            aria-hidden
          >
            {Array.from({ length: shown }, (_, i) => (
              <CaterpillarSprite
                key={i}
                def={caterpillarSprites(plot)[INSTAR_PATTERN[i]]}
                pixel={2.25}
                style={{ animationDelay: `${-((i * 0.37) % 1.6)}s` }}
              />
            ))}
          </div>
          <ChrysalisRow plot={plot} />
          <span
            data-testid={`hatching-${plot}`}
            title="Caterpillars on the plants, chrysalises waiting to open, and butterflies emerging each second"
          >
            🐛 {fmt(caterpillars)} / {fmt(cap)} · chrysalises{' '}
            {fmt(state.plots[plot].chrysalises)} · 🦋{' '}
            <strong>
              {formatSmallRate(butterflyRate(state, plot), numberFormat)}
            </strong>
            /s
          </span>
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
