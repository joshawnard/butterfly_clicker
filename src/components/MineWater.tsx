import React, { useContext } from 'react';

import GameContext from '../GameContext';
import { RESOURCE_TYPE } from '../types/resource';

const MineWater = () => {
  const { RESOURCES, RESOURCE_RATES, setResource } = useContext(GameContext);
  const { WATER } = RESOURCES;
  const { WATER_RATE } = RESOURCE_RATES;

  const handleSetWater = () => {
    setResource(RESOURCE_TYPE.WATER, WATER + 1);
  };

  return (
    <span className="mine-water" data-testid="mine-water">
      <span>
        <span style={{ color: 'cadetblue' }}>&#9830;</span> Water:{' '}
        {Math.floor(WATER)}
      </span>
      <button className="mine-btn" onClick={handleSetWater}>
        Mine Water
      </button>{' '}
      <span>{WATER_RATE}/s</span>
    </span>
  );
};

export default MineWater;
