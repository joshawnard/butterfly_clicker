import React from 'react';

import { useGame } from '../useGame';
import { PlotId } from '../game/config';
import {
  gardenMultiplier,
  releaseCost,
  speciesIncomePerGroup,
} from '../game/selectors';
import ProgressBar from './ProgressBar';

const MoveKaleidoscopeButton = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const cost = releaseCost(state, plot);
  const have = Math.floor(state.plots[plot].butterflies);
  const income = speciesIncomePerGroup(state, plot) * gardenMultiplier(state);

  return (
    <div className="release">
      <ProgressBar
        value={have}
        max={cost}
        tone="var(--butterfly)"
        label="Butterflies toward the next release"
      />
      <button
        className="btn-primary release-btn"
        data-testid={`move-kaleidoscope-${plot}`}
        disabled={have < cost}
        onClick={() => dispatch({ type: 'RELEASE', plot })}
        title="Move a group of butterflies to the Flower Garden"
        type="button"
      >
        Release {fmt(cost)} 🦋
      </button>
      <small className="hint">Each group earns {fmt(income)} Crystalis/s</small>
    </div>
  );
};

export default MoveKaleidoscopeButton;
