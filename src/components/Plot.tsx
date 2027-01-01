import React from 'react';

import { useGame } from '../useGame';
import { BANDS, EVENTS, GOLDEN, PLOTS, PlotId } from '../game/config';
import { formatDuration, formatSmallRate } from '../game/format';
import {
  caterpillarSprites,
  caterpillarsShown,
} from '../game/caterpillarSprites';
import { FAIRY } from '../game/scenerySprites';
import {
  butterflyRate,
  canAfford,
  caterpillarCap,
  plotBlessings,
  plotWaterUse,
  seedCost,
  waterPerPlant,
} from '../game/selectors';
import Icon from './Icon';
import BuyPlotButton from './BuyPlotButton';
import ButterflySprite from './ButterflySprite';
import CaterpillarSprite from './CaterpillarSprite';
import ChrysalisRow from './ChrysalisRow';
import SpriteImg from './SpriteImg';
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
  const { state, dispatch } = useGame();
  const numberFormat = state.settings.numberFormat;
  const { unlocked, plants, caterpillars } = state.plots[plot];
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
  const blessings = plotBlessings(state, plot);

  return (
    <article
      className={[
        'plot',
        blessings.length > 0 && 'plot-blessed',
        (state.golden.levels[plot] ?? 0) >= GOLDEN.edgeLevel && 'plot-golden',
      ]
        .filter(Boolean)
        .join(' ')}
      data-testid={`unlocked-plot-section-${plot}`}
    >
      {blessings.length > 0 && (
        <>
          <button
            aria-describedby={`fairy-tip-${plot}`}
            aria-label={`Fairy blessing the ${host}`}
            className="plot-fairy"
            data-testid={`fairy-${plot}`}
            type="button"
          >
            <SpriteImg def={FAIRY} pixel={2.25} />
          </button>
          <span className="fairy-tip" id={`fairy-tip-${plot}`} role="tooltip">
            {blessings.map(({ id, remaining }) => (
              <span key={id}>
                <strong>{EVENTS[id].label}</strong> ·{' '}
                {formatDuration(remaining)} left
                <br />
                {EVENTS[id].blessingHint}
              </span>
            ))}
          </span>
        </>
      )}
      <div className="plot-head plot-head-rows">
        <div className="plot-name-row">
          <span className="plot-name-sprite">
            <PlantSprite id={plot} pixel={PLANT_PIXEL} />
          </span>
          <h3>{host}</h3>
        </div>
      </div>

      {blessings.map((b) => (
        <p
          key={b.id}
          className="plot-blessing"
          data-testid={`blessing-${plot}`}
        >
          <Icon char="🧚" /> {EVENTS[b.id].blessing} ·{' '}
          {formatDuration(b.remaining)}
        </p>
      ))}

      <div className="plot-stat plot-stat-row">
        <span className="plant-count" data-testid={`plants-${plot}`}>
          <strong>{plants}</strong> {plants === 1 ? 'plant' : 'plants'}
        </span>
        <span
          className="plot-water"
          data-testid={`plot-water-${plot}`}
          title={`Each ${host} plant drinks ${waterPerPlant(state, plot).toFixed(2)} water/s`}
        >
          <Icon char="💧" />{' '}
          {plotWaterUse(state, plot).toFixed(plants > 0 ? 1 : 0)}/s
          <small> ({waterPerPlant(state, plot).toFixed(2)} each)</small>
        </span>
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
      <div className="plot-name-row species">
        <span className="plot-name-sprite">
          <ButterflySprite id={plot} pixel={PLANT_PIXEL} animate />
        </span>
        <div className="plot-butterfly">
          <div>{def.butterfly}</div>
          <div className="plot-butterfly-row">
            <span className={`band-badge band-${def.band}`}>{band.rarity}</span>
            <span
              className="species-rate"
              data-testid={`hatching-${plot}`}
              title="Butterflies emerging from this plot's chrysalises each second"
            >
              {formatSmallRate(butterflyRate(state, plot), numberFormat)}/s
            </span>
          </div>
        </div>
      </div>
      {maxed && (
        <p className="hint plot-hint">Full: plant more {host} for more.</p>
      )}

      {plants > 0 && (
        <div className="critters">
          <ChrysalisRow plot={plot} />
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
        </div>
      )}

      <MoveKaleidoscopeButton plot={plot} />
    </article>
  );
};

export default Plot;
