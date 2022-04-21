import React, { useContext } from 'react';

import GameContext from '../GameContext';
import CrystalisIcon from './CrystalisIcon';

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
        <CrystalisIcon />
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