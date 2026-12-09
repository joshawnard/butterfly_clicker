import React from 'react';

import { useGame } from '../useGame';
import { PlotId } from '../game/config';
import {
  canAfford,
  isPlotPurchasable,
  plotUnlockCost,
} from '../game/selectors';
import CostLabel from './CostLabel';

const BuyPlotButton = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch } = useGame();
  const cost = plotUnlockCost(plot);
  const purchasable = isPlotPurchasable(state, plot);

  return (
    <div className="plot-locked">
      <button
        className="unlock-plot-btn"
        data-testid={`buy-item-${plot}`}
        disabled={!purchasable || !canAfford(state, cost)}
        onClick={() => dispatch({ type: 'UNLOCK_PLOT', plot })}
        type="button"
      >
        Unlock {plot} plot
      </button>
      <div>
        <CostLabel cost={cost} />
      </div>
      {!purchasable && (
        <small className="hint">Unlock the previous plot first.</small>
      )}
    </div>
  );
};

export default BuyPlotButton;
