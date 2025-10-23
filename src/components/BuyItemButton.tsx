import React, { useContext } from 'react';

import { storeItem } from '../types/storeItem';
import GameContext from '../GameContext';
import { RESOURCE_TYPE } from '../types/resource';

interface Props {
  name: storeItem;
  price: number;
}

const BuyItemButton = ({ name, price }: Props) => {
  const {
    CURRENCY_NAME,
    INVENTORY,
    RESOURCES,
    setInventory,
    setResource,
    setUnlocks,
  } = useContext(GameContext);
  const { CURRENCY } = RESOURCES;

  const cannotAfford = (price: number): boolean => {
    return CURRENCY - price < 0;
  };

  const handleUnlock = (name: string) => {
    setUnlocks(name);
  };

  const handleBuy = ({ price, name }: { price: number; name: storeItem }) => {
    if (CURRENCY - price < 0) {
      // TODO: implement toast notification
      throw Error(`Not enough ${CURRENCY_NAME}`);
    } else {
      const inventoryObject = name.split('.')[0];
      const itemType = name.split('.')[1];

      if (itemType === 'seeds') {
        // TODO: consider combining currency and inventory into one object for state update
        setInventory({
          ...INVENTORY,
          [inventoryObject]: { seeds: INVENTORY[inventoryObject].seeds + 1 },
        });
      }

      if (itemType === 'unlock') {
        handleUnlock(inventoryObject);
      }

      setResource(RESOURCE_TYPE.CURRENCY, CURRENCY - price);
    }
  };

  return (
    <button
      data-testid={`buy-item-${name}`}
      disabled={cannotAfford(price)}
      onClick={() => {
        handleBuy({ name, price });
      }}
    >
      Buy
    </button>
  );
};

export default BuyItemButton;
