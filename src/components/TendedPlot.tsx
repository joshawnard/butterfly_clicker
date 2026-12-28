import React from 'react';

import { useGame } from '../useGame';
import { BANDS, EVENTS, PLOTS, PlotId } from '../game/config';
import { formatDuration, formatSmallRate } from '../game/format';
import {
  butterflyRate,
  canAfford,
  caterpillarCap,
  plotBlessings,
  plotWaterUse,
  seedCost,
  waterPerPlant,
} from '../game/selectors';
import ButterflySprite from './ButterflySprite';
import CostLabel from './CostLabel';
import Icon from './Icon';
import PlantBed from './PlantBed';
import PlantSeedButton from './PlantSeedButton';
import PlantSprite from './PlantSprite';

/**
 * The plot you've picked, close up at the foot of the meadow. It stays in
 * reach while the meadow scrolls, so buying and planting never move.
 */
const TendedPlot = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const { plants, caterpillars, chrysalises } = state.plots[plot];
  const def = PLOTS[plot];
  const host = def.hostPlant;
  const band = BANDS.find((b) => b.id === def.band)!;
  const cost = seedCost(state, plot);
  const maxed = plants > 0 && caterpillars >= caterpillarCap(state, plot);

  return (
    <section
      aria-label={`Tending ${host}`}
      className="tended"
      data-testid="tended-plot"
    >
      <PlantBed plot={plot} plants={plants} view="close" />
      <div className="tended-desk">
        <div
          className="tended-plant"
          role="group"
          aria-label={`${host} plants`}
        >
          <PlantSprite id={plot} pixel={2.5} />
          <div className="tended-about">
            <div className="tended-title">
              <h3>{host}</h3>
              <span className="plant-count" data-testid={`plants-${plot}`}>
                <strong>{fmt(plants)}</strong>{' '}
                {plants === 1 ? 'plant' : 'plants'}
              </span>
            </div>
            <div
              className="plot-water"
              data-testid={`plot-water-${plot}`}
              title={`Each ${host} plant drinks ${waterPerPlant(state, plot).toFixed(2)} water/s`}
            >
              <Icon char="💧" /> Drinks{' '}
              {plotWaterUse(state, plot).toFixed(plants > 0 ? 1 : 0)}/s
              <small> ({waterPerPlant(state, plot).toFixed(2)} each)</small>
            </div>
          </div>
          <div className="seed-pill" role="group" aria-label={`${host} seeds`}>
            <button
              aria-label={`Buy ${host} seed`}
              className="pill-half pill-seed"
              data-testid={`buy-item-${plot}.seeds`}
              disabled={!canAfford(state, cost)}
              onClick={() => dispatch({ type: 'BUY_SEED', plot })}
              title={`Buy a ${host} seed`}
              type="button"
            >
              <span className="pill-label">Seed</span>
              <CostLabel cost={cost} />
            </button>
            <PlantSeedButton plotName={plot} />
          </div>
        </div>
        <div
          className="tended-butterfly"
          role="group"
          aria-label={def.butterfly}
          data-testid="tended-butterfly"
        >
          <span className="tended-portrait">
            <ButterflySprite id={plot} pixel={2} animate />
          </span>
          <div className="tended-about">
            <div className="tended-title">
              <h3>{def.butterfly}</h3>
              <span
                className={`band-badge band-${def.band}`}
                title={`How this butterfly is doing in the wild: ${band.rarity.toLowerCase()}`}
              >
                {band.rarity}
              </span>
            </div>
            <div className="tended-stats">
              <span
                className="species-rate"
                data-testid={`hatching-${plot}`}
                title="Butterflies emerging from this plot's chrysalises each second"
              >
                {formatSmallRate(
                  butterflyRate(state, plot),
                  state.settings.numberFormat
                )}
                /s hatching
              </span>
              <span className="tended-brood">
                {fmt(Math.floor(caterpillars))} caterpillars ·{' '}
                {fmt(Math.floor(chrysalises))} chrysalises
              </span>
              {maxed && (
                <span className="hint">Full: plant more {host} for more.</span>
              )}
              {plotBlessings(state, plot).map((b) => (
                <span
                  key={b.id}
                  className="plot-blessing"
                  data-testid={`blessing-${plot}`}
                >
                  <Icon char="🧚" /> {EVENTS[b.id].blessing} ·{' '}
                  {formatDuration(b.remaining)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TendedPlot;
