import React, { useContext } from 'react';

import BuyItemButton from './BuyItemButton';
import formatInventoryItemName from '../utils/formatInventoryItemName';
import GameContext from '../GameContext';
import getGnomeVillagePrerequisite from '../utils/getGnomeVillagePrerequisite';
import { RESOURCE_RATE_TYPE } from '../types/resource';
import { StoreItemInterface, StoreItemType } from '../types/store';
import {
  CABBAGE_SEED_PRICE,
  COTTONWOOD_SEED_PRICE,
  FENNEL_SEED_PRICE,
  GNOME_VILLAGE_UNLOCK_PRICE,
  IRON_PICKAXES_UNLOCK_PRICE,
  MILKWEED_SEED_PRICE,
} from '../constants/store';

const storeWrapperStyle = {
  display: 'flex',
  justifyContent: 'center',
};

const Store = (): React.JSX.Element => {
  const { RESOURCE_RATES, setResourceRate, UNLOCKS } = useContext(GameContext);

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
      requires: getGnomeVillagePrerequisite(UNLOCKS),
      type: StoreItemType.UNLOCK,
    },
    {
      description: 'Increases fertilizer production',
      name: 'iron_pickaxes.unlock',
      callable: () => {
        setResourceRate(
          RESOURCE_RATE_TYPE.FERTILIZER_MULTIPLIER,
          RESOURCE_RATES[RESOURCE_RATE_TYPE.FERTILIZER_MULTIPLIER] + 0.5
        );
      },
      price: IRON_PICKAXES_UNLOCK_PRICE,
      requires: UNLOCKS.gnome_village,
      type: StoreItemType.UNLOCK,
    },
  ];

  const renderStoreItem = (item: StoreItemInterface) => {
    return (
      <tr key={item.name}>
        <td style={{ padding: '5px 0px' }}>
          <div>{formatInventoryItemName(item.name)}</div>
          <small>{item.description}</small>
        </td>

        <td style={{ padding: '5px 0px' }}>{item.price}</td>

        <td style={{ padding: '5px 0px' }}>
          <BuyItemButton item={item} />
        </td>
      </tr>
    );
  };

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
                if (UNLOCKS[si.name.split('.')[0]]) {
                  return renderStoreItem(si);
                }

                return null;
              })}

            {storeItems
              .filter((si) => si.type === StoreItemType.UNLOCK)
              .map((si) => {
                if (!UNLOCKS[si.name.split('.')[0]] && si.requires) {
                  return renderStoreItem(si);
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
