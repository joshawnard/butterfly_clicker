import React, { useContext } from 'react';

import GameContext from '../GameContext';
import CrystalisIcon from './CrystalisIcon';

const MineCrystalis = () => {
  const { CURRENCY, CURRENCY_NAME, setCurrency, CURRENCY_PER_CLICK } =
    useContext(GameContext);

  const handleSetCurrency = () => {
    setCurrency(CURRENCY + (CURRENCY_PER_CLICK + 1));
  };

  return (
    <span className="mine-crystalis" data-testid="mine-crystalis">
      <p>Ticket selling rate: {CURRENCY_PER_CLICK}</p>

      <span>
        <CrystalisIcon /> {CURRENCY_NAME}: {CURRENCY}
      </span>

      <button className="mine-btn" onClick={handleSetCurrency}>
        Mine {CURRENCY_NAME}
      </button>
    </span>
  );
};

export default MineCrystalis;
