import React, { useContext } from 'react';

import GameContext from '../GameContext';
import { storeItem } from '../types/storeItem';
import StoreItem from './StoreItem';

interface StoreItemInterface {
  name: storeItem;
  price: number;
}

const CABBAGE_PRICE = 9;
const FENNEL_PRICE = 27;

const storeItems: StoreItemInterface[] = [
  {
    name: 'cabbageSeeds',
    price: CABBAGE_PRICE,
  },
  {
    name: 'fennelSeeds',
    price: FENNEL_PRICE,
  },
];

const Store = (): JSX.Element => {
  return (
    <div
      className="store"
      data-testid="store"
    >
      <h3>
        Store
      </h3>

      {
        storeItems.map((si) => {
          return (
            <StoreItem
              name={si.name}
              price={si.price}
            />
          );
        })
      }
    </div>
  );
};

export default Store;