import React, { useContext } from 'react';

import { storeItem } from '../types/storeItem';
import BuyItemButton from "./BuyItemButton";
import formatInventoryItemName from "../utils/formatInventoryItemName";
import GameContext from "../GameContext";

interface StoreItemInterface {
  name: storeItem;
  price: number;
}

const CABBAGE_SEED_PRICE = 9;
const FENNEL_SEED_PRICE = 49;
const MILKWEED_SEED_PRICE = 269;

const storeItems: StoreItemInterface[] = [
  {
    name: 'cabbage.seeds',
    price: CABBAGE_SEED_PRICE,
  },
  {
    name: 'fennel.seeds',
    price: FENNEL_SEED_PRICE,
  },
  {
    name: 'milkweed.seeds',
    price: MILKWEED_SEED_PRICE,
  },
];

const storeWrapperStyle = {
  display: "flex",
  justifyContent: "center",
};

const Store = (): JSX.Element => {
  const { unlocks } = useContext(GameContext);

  return (
    <div
      className="store"
      data-testid="store"
    >
      <h3>
        Store
      </h3>

      <div style={storeWrapperStyle}>
        <table>
          <thead>
            <tr>
              <td>
                Item
              </td>

              <td>
                Price
              </td>
            </tr>
          </thead>

          <tbody>
          {
            storeItems.map((si) => {
              if (unlocks[si.name.split('.')[0]]) {
                return (
                  <tr key={si.name}>
                    <td>
                      {formatInventoryItemName(si.name)}
                    </td>

                    <td>
                      {si.price}
                    </td>

                    <td>
                      <BuyItemButton name={si.name} price={si.price} />
                    </td>
                  </tr>
                );
              }

              return null;
            })
          }
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Store;