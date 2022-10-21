import React, { useContext, useState } from 'react';

import InventoryItem from './InventoryItem';

import { storeItem } from '../types/storeItem';
import GameContext from '../GameContext';

const Inventory = () => {
  const {
    INVENTORY: {
      cabbage: { seeds: cabbageSeeds },
      fennel: { seeds: fennelSeeds },
    },
  } = useContext(GameContext);

  return (
    <>
      <div
        className="inventory"
        data-testid="inventory"
      >
        <h3>
          Inventory
        </h3>

        <ul>
          <InventoryItem
            amount={cabbageSeeds}
            name="cabbage.seeds"
          />

          <InventoryItem
            amount={fennelSeeds}
            name="fennel.seeds"
          />
        </ul>
      </div>
    </>
  );
};

export default Inventory;