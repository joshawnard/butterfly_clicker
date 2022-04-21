import React, { useContext } from 'react';
import GameContext from '../GameContext';

interface Props {
  name: string;
  price: number;
}

const InventoryItem = ({
  name,
  price,
}: Props): JSX.Element => {
  const { CURRENCY_NAME } = useContext(GameContext);;

  return (
    <div data-testid={`inventory-item-${name}`}>
      <h4>
        {name} - ({price} {CURRENCY_NAME.slice(1).toLowerCase()})
      </h4>
    </div>
  );
};

export default InventoryItem;