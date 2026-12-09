import React from 'react';

import { useGame } from '../useGame';
import { PLOTS, PlotId } from '../game/config';
import { caterpillarCap } from '../game/selectors';
import BuyPlotButton from './BuyPlotButton';
import MoveKaleidoscopeButton from './MoveKaleidoscopeButton';
import PlantSeedButton from './PlantSeedButton';

const Plot = ({ plot }: { plot: PlotId }) => {
  const { state, fmt } = useGame();
  const { unlocked, plants, caterpillars, butterflies } = state.plots[plot];

  if (!unlocked) {
    return (
      <div className="plot" data-testid={`plot-unlock-${plot}`}>
        <h3>{plot}</h3>
        <BuyPlotButton plot={plot} />
      </div>
    );
  }

  const cap = caterpillarCap(state, plot);
  const maxed = plants > 0 && caterpillars >= cap;

  return (
    <div className="plot" data-testid={`unlocked-plot-section-${plot}`}>
      <h3>{plot}</h3>
      <small>{PLOTS[plot].butterfly}</small>

      <PlantSeedButton plotName={plot} />

      <h4>Plants: {plants}</h4>

      {plants > 0 && (
        <>
          <h4>
            Caterpillars: {fmt(caterpillars)} / {fmt(cap)}
          </h4>
          {maxed && <p>Plant more {plot} to get more caterpillars!</p>}
        </>
      )}

      {butterflies >= 1 && <h4>Butterflies: {fmt(butterflies)}</h4>}

      <MoveKaleidoscopeButton plot={plot} />
    </div>
  );
};

export default Plot;
