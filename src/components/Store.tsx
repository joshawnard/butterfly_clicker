import React, { useContext } from 'react';

import { storeItem } from '../types/storeItem';
import BuyItemButton from './BuyItemButton';
import formatInventoryItemName from '../utils/formatInventoryItemName';
import GameContext from '../GameContext';
import getGnomeVillagePrerequisite from '../utils/getGnomeVillagePrerequisite';

enum StoreItemType {
  SEED = 'seed',
  UNLOCK = 'unlock',
}
interface StoreItemInterface {
  name: storeItem;
  price: number;
  requires?: boolean;
  type: StoreItemType;
}

const CABBAGE_SEED_PRICE = 9;
const COTTONWOOD_SEED_PRICE = 989;
const FENNEL_SEED_PRICE = 49;
const MILKWEED_SEED_PRICE = 269;
const GNOME_VILLAGE_UNLOCK_PRICE = 500;

const storeWrapperStyle = {
  display: 'flex',
  justifyContent: 'center',
};

const Store = (): JSX.Element => {
  const { unlocks } = useContext(GameContext);

  const storeItems: StoreItemInterface[] = [
    // SEEDS
    {
      name: 'cabbage.seeds',
      price: CABBAGE_SEED_PRICE,
      type: StoreItemType.SEED,
    },
    {
      name: 'cottonwood.seeds',
      price: COTTONWOOD_SEED_PRICE,
      type: StoreItemType.SEED,
    },
    {
      name: 'fennel.seeds',
      price: FENNEL_SEED_PRICE,
      type: StoreItemType.SEED,
    },
    {
      name: 'milkweed.seeds',
      price: MILKWEED_SEED_PRICE,
      type: StoreItemType.SEED,
    },

    // UNLOCKS
    {
      name: 'gnome_village.unlock',
      price: GNOME_VILLAGE_UNLOCK_PRICE,
      requires: getGnomeVillagePrerequisite(unlocks),
      type: StoreItemType.UNLOCK,
    },
  ];

  return (
    <div className="store" data-testid="store">
      <h3>Store</h3>

      <div style={storeWrapperStyle}>
        <table>
          <thead>
            <tr>
              <td>Item</td>

              <td>Price</td>
            </tr>
          </thead>

          <tbody>
            {storeItems
              .filter((si) => si.type === StoreItemType.SEED)
              .map((si) => {
                if (unlocks[si.name.split('.')[0]]) {
                  return (
                    <tr key={si.name}>
                      <td style={{ padding: '5px 0px' }}>
                        {formatInventoryItemName(si.name)}
                      </td>

                      <td style={{ padding: '5px 0px' }}>{si.price}</td>

                      <td style={{ padding: '5px 0px' }}>
                        <BuyItemButton name={si.name} price={si.price} />
                      </td>
                    </tr>
                  );
                }

                return null;
              })}

            {storeItems
              .filter((si) => si.type === StoreItemType.UNLOCK)
              .map((si) => {
                if (!unlocks[si.name.split('.')[0]] && si.requires) {
                  return (
                    <tr key={si.name}>
                      <td style={{ padding: '5px 0px' }}>
                        {formatInventoryItemName(si.name)}
                      </td>

                      <td style={{ padding: '5px 0px' }}>{si.price}</td>

                      <td style={{ padding: '5px 0px' }}>
                        <BuyItemButton name={si.name} price={si.price} />
                      </td>
                    </tr>
                  );
                }

                return null;
              })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Store;
