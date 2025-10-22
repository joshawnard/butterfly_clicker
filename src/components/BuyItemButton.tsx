import React, { useContext } from 'react';

import { storeItem } from "../types/storeItem";
import GameContext from "../GameContext";

interface Props {
  name: storeItem;
  price: number;
}

const BuyItemButton = ({
  name,
  price,
}: Props) => {
  const {
    CURRENCY,
    CURRENCY_NAME,
    INVENTORY,
    setCurrency,
    setInventory,
  } = useContext(GameContext);

  const cannotAfford = (price: number): boolean => {
    return CURRENCY - price < 0;
  };

  const handleBuy = ({ price, name }: { price: number; name: storeItem; }) => {
    if (CURRENCY - price < 0) {
      // TODO: implement toast notification
      throw Error(`Not enough ${CURRENCY_NAME}`);
    } else {
      const inventoryObject = name.split(".")[0];

      // TODO: consider combining crystalis and inventory into one object for state update
      setCurrency(CURRENCY - price);
      setInventory({
        ...INVENTORY,
        [inventoryObject]: { seeds: INVENTORY[inventoryObject].seeds + 1 },
      });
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