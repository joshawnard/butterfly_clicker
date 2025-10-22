import React, { useContext } from 'react';

import GameContext from '../GameContext';

const MineFertilizer = () => {
  const { FERTILIZER, FERTILIZER_PER_CLICK, setFertilizer } =
    useContext(GameContext);

  const handleSetFertilizer = () => {
    setFertilizer(FERTILIZER + FERTILIZER_PER_CLICK);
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
