import React from 'react';

import { useGame } from '../useGame';
import { BANDS, PLOTS, PLOT_IDS, PlotId } from '../game/config';
import { formatSmallRate } from '../game/format';
import { butterflyRate, plotAttention } from '../game/selectors';
import Icon from './Icon';
import MeadowPlot from './MeadowPlot';
import { LOCKED_PREVIEW } from './Plots';
import ReleaseAllButton from './ReleaseAllButton';
import TendedPlot from './TendedPlot';

interface Props {
  /** The plot shown close up; null until there is one. */
  tended: PlotId | null;
  onTend: (plot: PlotId) => void;
}

/** The meadow: every plot as a bed in its habitat, and one of them close up. */
const Meadow = ({ tended, onTend }: Props) => {
  const { state, dispatch } = useGame();
  const locked = PLOT_IDS.filter((id) => !state.plots[id].unlocked);
  const preview = new Set<PlotId>(locked.slice(0, LOCKED_PREVIEW));
  const visible = PLOT_IDS.filter(
    (id) => state.plots[id].unlocked || preview.has(id)
  );
  const hidden = PLOT_IDS.length - visible.length;

  return (
    <section className="plots plots-meadow" data-testid="plots">
      {state.dry && (
        <p className="alert" role="alert">
          <Icon char="💧" /> The plots are dry, so caterpillars have stopped
          growing.
        </p>
      )}
      <div className="meadow">
        <div className="meadow-bands">
          {BANDS.map((band) => {
            const inBand = visible.filter((id) => PLOTS[id].band === band.id);
            if (inBand.length === 0) return null;
            const found = PLOT_IDS.filter(
              (id) => PLOTS[id].band === band.id && state.plots[id].unlocked
            ).length;
            const folded = state.settings.collapsedBands.includes(band.id);
            const needYou = inBand.filter(
              (id) => plotAttention(state, id).length > 0
            ).length;
            const rate = inBand.reduce(
              (r, id) => r + butterflyRate(state, id),
              0
            );
            return (
              <div
                key={band.id}
                className={`band band-${band.id}${folded ? ' band-folded' : ''}`}
                data-testid={`band-${band.id}`}
              >
                <h3 className="band-head">
                  <button
                    aria-expanded={!folded}
                    className="band-toggle"
                    onClick={() =>
                      dispatch({ type: 'TOGGLE_BAND', band: band.id })
                    }
                    type="button"
                  >
                    <span aria-hidden>{folded ? '▸' : '▾'}</span> {band.label}
                  </button>
                  <span className="band-rarity">{band.rarity}</span>
                  <ReleaseAllButton band={band} />
                  {folded && (
                    <span
                      className="band-summary"
                      data-testid={`band-summary-${band.id}`}
                    >
                      <Icon char="🦋" />{' '}
                      {formatSmallRate(rate, state.settings.numberFormat)}/s
                      {needYou > 0 && (
                        <span className="band-needs">
                          {' '}
                          · {needYou} {needYou === 1 ? 'needs' : 'need'} you
                        </span>
                      )}
                    </span>
                  )}
                  <span className="band-count">{found}/4 found</span>
                </h3>
                {!folded && (
                  <div className="meadow-beds">
                    <span className="meadow-fence" aria-hidden />
                    {inBand.map((id) => (
                      <MeadowPlot
                        key={id}
                        plot={id}
                        tended={id === tended}
                        onTend={onTend}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {hidden > 0 && (
          <p className="more-species" data-testid="more-species">
            🔍 {hidden} more species to discover
          </p>
        )}
      </div>
      {tended && <TendedPlot plot={tended} />}
    </section>
  );
};

export default Meadow;
