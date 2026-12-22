import React, { useState } from 'react';

import { useGame } from '../useGame';
import { BANDS, PLOTS, PLOT_IDS, PlotId } from '../game/config';
import { formatSmallRate } from '../game/format';
import {
  butterflyRate,
  plotAttention,
  releasableGroups,
} from '../game/selectors';
import Icon, { IconText } from './Icon';
import Plot from './Plot';

/** Locked species shown ahead of you; the rest stay a mystery. */
export const LOCKED_PREVIEW = 2;

let popSeq = 0;

/** Cards or rows, and Release all. */
const Toolbar = () => {
  const { state, dispatch, fmt } = useGame();
  const [pops, setPops] = useState<{ key: number; text: string }[]>([]);
  const groups = releasableGroups(state);

  const releaseAll = () => {
    dispatch({ type: 'RELEASE_ALL' });
    setPops((p) => [
      ...p.slice(-2),
      { key: ++popSeq, text: `+${fmt(groups)} 🦋` },
    ]);
  };

  return (
    <div className="plots-toolbar">
      <span className="release-all-wrap">
        <button
          className="btn-primary release-btn"
          data-testid="release-all"
          disabled={groups === 0}
          onClick={releaseAll}
          type="button"
        >
          <Icon char="🦋" /> Release all
          {groups > 0 &&
            ` (${fmt(groups)} ${groups === 1 ? 'group' : 'groups'})`}
        </button>
        {pops.map(({ key, text }) => (
          <span
            key={key}
            className="pop release-all-pop"
            aria-hidden
            onAnimationEnd={() =>
              setPops((p) => p.filter((pop) => pop.key !== key))
            }
          >
            <IconText text={text} />
          </span>
        ))}
      </span>
    </div>
  );
};

const Plots = () => {
  const { state, dispatch } = useGame();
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
          <Icon char="💧" /> The plots are dry, so caterpillars have stopped
          growing.
        </p>
      )}
      <Toolbar />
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
        const rate = inBand.reduce((r, id) => r + butterflyRate(state, id), 0);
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
                onClick={() => dispatch({ type: 'TOGGLE_BAND', band: band.id })}
                type="button"
              >
                <span aria-hidden>{folded ? '▸' : '▾'}</span> {band.label}
              </button>
              <span className="band-rarity">{band.rarity}</span>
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
              <div className="plots-grid">
                {inBand.map((id) => (
                  <Plot key={id} plot={id} />
                ))}
              </div>
            )}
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
