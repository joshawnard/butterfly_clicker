import React, { useContext } from 'react';

import GameContext from '../GameContext';
import CrystalisIcon from './CrystalisIcon';
import { RESOURCE_TYPE } from '../types/resource';

const MineCrystalis = () => {
  const { CURRENCY_NAME, RESOURCES, RESOURCE_RATES, setResource } =
    useContext(GameContext);
  const { CURRENCY } = RESOURCES;
  const { CURRENCY_RATE } = RESOURCE_RATES;

  const handleSetCurrency = () => {
    setResource(RESOURCE_TYPE.CURRENCY, CURRENCY + (CURRENCY_RATE + 1));
  };

  return (
    <span className="mine-crystalis" data-testid="mine-crystalis">
      <p>Ticket selling rate: {CURRENCY_RATE}</p>
      <span>
        <CrystalisIcon /> {CURRENCY_NAME}: {Math.floor(CURRENCY)}
      </span>
      <button className="mine-btn" onClick={handleSetCurrency}>
        Mine {CURRENCY_NAME}
      </button>{' '}
      <span>{CURRENCY_RATE}/s</span>
    </span>
  );
};

export default MineCrystalis;
