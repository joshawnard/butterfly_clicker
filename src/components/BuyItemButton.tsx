import React, { useContext } from 'react';

import GameContext from '../GameContext';
import { RESOURCE_TYPE } from '../types/resource';
import { StoreItemInterface } from '../types/store';

interface Props {
  item: StoreItemInterface;
}

const BuyItemButton = ({ item }: Props) => {
  const { callable, name, price } = item;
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

  const handleBuy = () => {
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

      // Call any additional functionality, like increasing resource rates
      // for unlocking iron pickaxes
      callable?.();
    }
  };

  return (
    <button
      data-testid={`buy-item-${name}`}
      disabled={cannotAfford(price)}
      onClick={() => {
        handleBuy();
      }}
    >
      Buy
    </button>
  );
};

export default BuyItemButton;
