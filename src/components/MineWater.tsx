import React, { useContext } from 'react';

import GameContext from '../GameContext';

const MineWater = () => {
  const {

    handleSetWater,
    WATER,
  } = useContext(GameContext);

  return (
    <span
      className="mine-water"
      data-testid="mine-water"
    >
      <span>
        <span style={{ color: 'cadetblue' }}>
          &#9830;
        </span>
        {' '}
        Water: {WATER}
      </span>

      <button
        className="mine-btn"
        onClick={handleSetWater}
      >
        Mine Water
      </button>
    </span>
  );
};

export default MineWater;

