import React from 'react';

import { useGame } from '../useGame';
import { PlotId } from '../game/config';
import { canAfford, plantCost, resourceCap } from '../game/selectors';

const PlantSeedButton = ({ plotName }: { plotName: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const cost = plantCost(state, plotName);
  const fertilizer = cost.fertilizer ?? 0;
  const affordable = canAfford(state, cost);
  const tooBig = fertilizer > resourceCap(state, 'fertilizer');
  const hasSeed = state.plots[plotName].seeds > 0;

  let note = `Costs ${fmt(fertilizer)} fertilizer`;
  if (!affordable) note = `Need ${fmt(fertilizer)} fertilizer`;
  if (tooBig) note += ': build more Compost Bins';
  if (!hasSeed) note = 'buy a seed first';

  return (
    <button
      data-testid={`plant-${plotName}-seeds`}
      disabled={!hasSeed || !affordable}
      onClick={() => dispatch({ type: 'PLANT', plot: plotName })}
      type="button"
    >
      Plant {plotName} seeds ({note})
    </button>
  );
};

export default PlantSeedButton;
