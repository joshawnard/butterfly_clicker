import React from 'react';

import { useGame } from '../useGame';
import { PLOTS, PlotId } from '../game/config';
import { canAfford, plantCost, resourceCap } from '../game/selectors';

const PlantSeedButton = ({ plotName }: { plotName: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const cost = plantCost(state, plotName);
  const fertilizer = cost.fertilizer ?? 0;
  const affordable = canAfford(state, cost);
  const tooBig = fertilizer > resourceCap(state, 'fertilizer');
  const hasSeed = state.plots[plotName].seeds > 0;

  let note = `🍂 ${fmt(fertilizer)} fertilizer`;
  if (!affordable) note = `Need 🍂 ${fmt(fertilizer)} fertilizer`;
  if (tooBig) note = `Needs 🍂 ${fmt(fertilizer)}: build more Compost Bins`;
  if (!hasSeed) note = 'Buy a seed first';

  return (
    <button
      className="plant-btn"
      title={`Plant a ${PLOTS[plotName].hostPlant} seed`}
      data-testid={`plant-${plotName}-seeds`}
      disabled={!hasSeed || !affordable}
      onClick={() => dispatch({ type: 'PLANT', plot: plotName })}
      type="button"
    >
      <span>
        Plant
        {hasSeed && (
          <small className="plant-seeds"> ×{state.plots[plotName].seeds}</small>
        )}
      </span>
      <small>{note}</small>
    </button>
  );
};

export default PlantSeedButton;
