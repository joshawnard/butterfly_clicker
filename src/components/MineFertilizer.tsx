import React, { useContext } from 'react';

import GameContext from '../GameContext';
import { RESOURCE_TYPE } from '../types/resource';

const MineFertilizer = () => {
  const { RESOURCES, setResource } = useContext(GameContext);
  const { FERTILIZER } = RESOURCES;

  const handleSetFertilizer = () => {
    setResource(RESOURCE_TYPE.FERTILIZER, FERTILIZER + 1);
  };

  return (
    <span className="mine-fertilizer" data-testid="mine-fertilizer">
      <span>
        <span style={{ color: 'cadetblue' }}>&#9830;</span> Fertilizer:{' '}
        {FERTILIZER}
      </span>

      <button className="mine-btn" onClick={handleSetFertilizer}>
        Mine Fertilizer
      </button>
    </span>
  );
};

export default MineFertilizer;
