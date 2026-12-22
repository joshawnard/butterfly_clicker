import React from 'react';

import { useGame } from '../useGame';
import { Cost, RESOURCES, ResourceId } from '../game/config';
import Icon from './Icon';

/** "🍯 50 + 🍂 100", with parts you can't afford shown in red. */
const CostLabel = ({ cost }: { cost: Cost }) => {
  const { state, fmt } = useGame();
  const parts = Object.entries(cost) as [ResourceId, number][];
  return (
    <span className="cost">
      {parts.map(([id, amount], i) => (
        <span
          key={id}
          className={state.resources[id] >= amount ? '' : 'cost-short'}
          title={RESOURCES[id].label}
        >
          {i > 0 && ' + '}
          <Icon char={RESOURCES[id].icon} /> {fmt(amount)}
        </span>
      ))}
    </span>
  );
};

export default CostLabel;
