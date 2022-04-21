import React, { useContext } from 'react';

import CrystalisIcon from './CrystalisIcon';
import GameContext from '../GameContext';

import formatInventoryItemName from '../utils/formatInventoryItemName';

import { storeItem } from '../types/storeItem';

interface Props {
  name: storeItem;
  price: number;
}

const StoreItem = ({
  name,
  price,
}: Props): JSX.Element => {
  const formattedName = formatInventoryItemName(name);

  const {
    CRYSTALIS,
    CURRENCY_NAME,
    INVENTORY,
    setCrystalis,
    setInventory,
  } = useContext(GameContext);

  const cannotAfford = (price: number): boolean => {
    return CRYSTALIS - price < 0;
  };

  const handleBuy = ({ price, name }: { price: number; name: storeItem; }) => {
    if (CRYSTALIS - price < 0) {
      // TODO: implement toast notification
      throw Error(`Not enough ${CURRENCY_NAME}`);
    } else {
      // TODO: consider combining crystalis and inventory into one object for state update
      setCrystalis(CRYSTALIS - price);
      setInventory({
        ...INVENTORY,
        [name]: INVENTORY[name] + 1,
      });
    }
  };

  return (
    <div data-testid={`inventory-item-${name}`}>
      <h4>
        {formattedName} - {price}<CrystalisIcon />
      </h4>

      <button
        disabled={cannotAfford(price)}
        onClick={() => {
          handleBuy({ name, price });
        }}
      >
        Buy {formattedName}
      </button>
    </div>
  );
};

export default StoreItem;