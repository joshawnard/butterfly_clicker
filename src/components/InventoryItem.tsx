import React, { useContext } from 'react';
import GameContext from '../GameContext';

import formatInventoryItemName from '../utils/formatInventoryItemName';

interface Props {
  name: string;
  amount: number;
}

const InventoryItem = ({
  name,
  amount,
}: Props): JSX.Element => {
  const { CURRENCY_NAME } = useContext(GameContext);

  return (
    <li data-testid={`inventory-item-${name}`}>
      {formatInventoryItemName(name)} - {amount}
    </li>
  );
};

export default InventoryItem;