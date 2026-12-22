import React from 'react';

import { useGame } from '../useGame';
import { Cost, RESOURCES, ResourceId } from '../game/config';
import Icon from './Icon';

interface Props {
  cost: Cost;
  /**
   * Each part as its own chip, wrapping onto as many lines as it needs: for
   * a cost beside a button. Without it, the cost reads as a line of text.
   */
  chips?: boolean;
}

/**
 * "🍯 50 + 🍂 100", with parts you can't afford in red. A chip you're short
 * of also fills up as you gather, so the closest one is easy to spot; its
 * number is the price, which stays put while your stock changes.
 */
const CostLabel = ({ cost, chips = false }: Props) => {
  const { state, fmt } = useGame();
  const parts = Object.entries(cost) as [ResourceId, number][];
  return (
    <span className={chips ? 'cost cost-chips' : 'cost'}>
      {parts.map(([id, amount], i) => {
        const have = state.resources[id];
        const short = have < amount;
        const { label, icon } = RESOURCES[id];
        return (
          <span
            key={id}
            className={short ? 'cost-short' : ''}
            style={
              chips && short
                ? ({
                    '--have': `${Math.floor((100 * have) / amount)}%`,
                  } as React.CSSProperties)
                : undefined
            }
            title={
              short ? `${label}: ${fmt(Math.ceil(amount - have))} more` : label
            }
          >
            {!chips && i > 0 && ' + '}
            <Icon char={icon} /> {fmt(amount)}
          </span>
        );
      })}
    </span>
  );
};

export default CostLabel;
