import React from 'react';

import { useGame } from '../useGame';
import { PLOTS, PlotId } from '../game/config';
import { canAfford, plantCost, resourceCap } from '../game/selectors';
import CostLabel from './CostLabel';

/** The Plant half of a plot's seed pill: seeds in hand and what it costs. */
const PlantSeedButton = ({ plotName }: { plotName: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const cost = plantCost(state, plotName);
  const fertilizer = cost.fertilizer ?? 0;
  const water = cost.water ?? 0;
  const affordable = canAfford(state, cost);
  const tooBig = fertilizer > resourceCap(state, 'fertilizer');
  const tooWet = water > resourceCap(state, 'water');
  const seeds = state.plots[plotName].seeds;
  const host = PLOTS[plotName].hostPlant;

  // Why it can't plant, for the tooltip.
  let why = `Plant a ${host} seed`;
  if (!affordable) {
    why = `Need 🍂 ${fmt(fertilizer)} fertilizer and 💧 ${fmt(water)} water`;
  }
  if (tooWet) why = `Needs 💧 ${fmt(water)}: build more Water Troughs`;
  if (tooBig) why = `Needs 🍂 ${fmt(fertilizer)}: build more Compost Bins`;
  if (seeds < 1) why = 'Buy a seed first';

  return (
    <button
      aria-label={`Plant ${host} seed`}
      className="pill-half pill-plant"
      data-testid={`plant-${plotName}-seeds`}
      disabled={seeds < 1 || !affordable}
      onClick={() => dispatch({ type: 'PLANT', plot: plotName })}
      title={why}
      type="button"
    >
      <span className="pill-label">
        Plant{seeds > 0 && <span className="plant-seeds"> ×{seeds}</span>}
      </span>
      <CostLabel cost={cost} />
    </button>
  );
};

export default PlantSeedButton;
