import React, { useContext } from 'react';

import GameContext from '../GameContext';

const MineCrystalis = () => {
  const {
    CRYSTALIS,
    CURRENCY_NAME,
    handleSetCrystalis,
    TICKETS_PER_CLICK,
  } = useContext(GameContext);
  
  return (
    <span
      className="mine-crystalis"
      data-testid="mine-crystalis"
    >
      <p>
        Ticket selling rate: {TICKETS_PER_CLICK}
      </p>

      <span>
        <span style={{ color: 'cadetblue' }}>
          &#9830;
        </span>
        {' '}
        {CURRENCY_NAME}: {CRYSTALIS}
      </span>

      <button
        className="mine-btn"
        onClick={handleSetCrystalis}
      >
        Mine Crystalis
      </button>
    </span>
  );
};

export default MineCrystalis;