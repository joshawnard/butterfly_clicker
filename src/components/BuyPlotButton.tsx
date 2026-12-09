import React from 'react';

import { useGame } from '../useGame';
import { PLOTS, PlotId } from '../game/config';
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
    <div className="plot-unlock">
      <p className="hint">
        {purchasable
          ? `Home of the ${PLOTS[plot].butterfly}.`
          : 'Unlock the previous plot first.'}
      </p>
      <button
        className="btn-primary"
        data-testid={`buy-item-${plot}`}
        disabled={!purchasable || !canAfford(state, cost)}
        onClick={() => dispatch({ type: 'UNLOCK_PLOT', plot })}
        type="button"
      >
        Unlock {plot} plot
      </button>
      <CostLabel cost={cost} />
    </div>
  );
};

export default BuyPlotButton;
