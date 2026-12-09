import React from 'react';

import { useGame } from '../useGame';
import { PLOTS, PlotId } from '../game/config';
import { releaseCost } from '../game/selectors';

const MoveKaleidoscopeButton = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const cost = releaseCost(state, plot);
  const income = PLOTS[plot].incomePerKaleidoscope;

  return (
    <div>
      <button
        data-testid={`move-kaleidoscope-${plot}`}
        disabled={Math.floor(state.plots[plot].butterflies) < cost}
        onClick={() => dispatch({ type: 'RELEASE', plot })}
        title={`Each group in the garden earns ${income} Crystalis/s`}
        type="button"
      >
        ({fmt(cost)}) Move to Flower Garden
      </button>
    </div>
  );
};

export default MoveKaleidoscopeButton;
