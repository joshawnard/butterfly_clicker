import React, { useContext, useState } from 'react';
import GameContext from '../GameContext';
import { storeItem } from '../types/storeItem';

interface Inventory {
  cabbageSeeds: number;
  fennelSeeds: number;
}

const initialInventory: Inventory = {
  cabbageSeeds: 0,
  fennelSeeds: 0,
};

const FENNEL_PRICE = 9;

const Inventory = () => {
  const [INVENTORY, setInventory] = useState<Inventory>(initialInventory);
  const { fennelSeeds } = INVENTORY;

  const {
    CRYSTALIS,
    CURRENCY_NAME,
    setCrystalis,
  } = useContext(GameContext);;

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

  const cannotAfford = (price: number): boolean => {
    return CRYSTALIS - price < 0;
  };

  return (
    <>
      <div
        className="inventory"
        data-testid="inventory"
      >
        <h3>
          Inventory
        </h3>

        <p>
          Fennel seeds: {fennelSeeds}
        </p>
      </div>

      <h3>
        Store
      </h3>
      
      <button
        disabled={cannotAfford(FENNEL_PRICE)}
        onClick={() => {
          handleBuy({
            name: 'fennelSeeds',
            price: FENNEL_PRICE,
          });
        }}
      >
        Buy Fennel seeds
      </button>
    </>
  );
};

export default Inventory;