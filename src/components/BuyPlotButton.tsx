import React from 'react';

import { useGame } from '../useGame';
import { PLOTS, PlotId, RESOURCES, ResourceId } from '../game/config';
import {
  canAfford,
  isPlotPurchasable,
  plotUnlockCost,
} from '../game/selectors';
import CostLabel from './CostLabel';

const BuyPlotButton = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch } = useGame();
  const def = PLOTS[plot];
  const cost = plotUnlockCost(plot);
  const purchasable = isPlotPurchasable(state, plot);
  const habitat = Object.keys(def.habitatCost) as ResourceId[];

  return (
    <div className="plot-unlock">
      <p className="hint">
        {purchasable
          ? `Plant ${def.hostPlant} to attract a new species.`
          : 'Unlock the previous species first.'}
      </p>
      {habitat.length > 0 && (
        <p className="habitat" data-testid={`habitat-${plot}`}>
          Habitat needs {habitat.map((id) => RESOURCES[id].label).join(' and ')}
        </p>
      )}
      <button
        className="btn-primary"
        data-testid={`buy-item-${plot}`}
        disabled={!purchasable || !canAfford(state, cost)}
        onClick={() => dispatch({ type: 'UNLOCK_PLOT', plot })}
        type="button"
        aria-label={`Unlock ${def.hostPlant} plot`}
      >
        Unlock {def.hostPlant} plot
      </button>
      <CostLabel cost={cost} chips />
    </div>
  );
};

export default BuyPlotButton;
