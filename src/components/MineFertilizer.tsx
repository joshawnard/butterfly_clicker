import React, { useContext } from 'react';

import GameContext from '../GameContext';
import { RESOURCE_TYPE } from '../types/resource';

const MineFertilizer = () => {
  const { RESOURCES, RESOURCE_RATES, setResource } = useContext(GameContext);
  const { FERTILIZER } = RESOURCES;
  const { FERTILIZER_RATE } = RESOURCE_RATES;

  const handleSetFertilizer = () => {
    setResource(RESOURCE_TYPE.FERTILIZER, FERTILIZER + 1);
  };

  return (
    <span className="mine-fertilizer" data-testid="mine-fertilizer">
      <span>
        <span style={{ color: 'cadetblue' }}>&#9830;</span> Fertilizer:{' '}
        {Math.floor(FERTILIZER)}
      </span>
      <button className="mine-btn" onClick={handleSetFertilizer}>
        Mine Fertilizer
      </button>{' '}
      <span>{FERTILIZER_RATE}/s</span>
    </span>
  );
};

export default MineFertilizer;
