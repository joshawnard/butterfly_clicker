import React  from 'react';

import { storeItem } from '../types/storeItem';
import BuyItemButton from "./BuyItemButton";
import formatInventoryItemName from "../utils/formatInventoryItemName";

interface StoreItemInterface {
  name: storeItem;
  price: number;
}

const CABBAGE_SEED_PRICE = 9;
const FENNEL_SEED_PRICE = 27;

const storeItems: StoreItemInterface[] = [
  {
    name: 'cabbageSeeds',
    price: CABBAGE_SEED_PRICE,
  },
  {
    name: 'fennelSeeds',
    price: FENNEL_SEED_PRICE,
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

      <table>
        <thead>
          <tr>
            <td>
              Item
            </td>

            <td>
              Price
            </td>

            <td>
              Buy
            </td>
          </tr>
        </thead>

        <tbody>
        {
          storeItems.map((si) => {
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
          })
        }
        </tbody>
      </table>
    </div>
  );
};

export default Store;