import React, { useContext } from 'react';

import InventoryItem from './InventoryItem';

import GameContext from '../GameContext';

import { plotName } from "../types/plotName";

const Inventory = () => {
  const {
    INVENTORY,
    unlocks,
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

        {
          Object.entries(INVENTORY).map((inventory) => {
            if (unlocks[inventory[0]]) {
              const name = inventory[0] as plotName; // cabbage, fennel, etc

              return (
                // TODO: InventorySection component
                <div
                  key={name}
                  style={{ marginBottom: '15px' }}
                >
                  <h4
                    style={{
                      margin: '0 0 10px 0',
                      textAlign: 'left',
                    }}
                  >
                    {name}
                  </h4>

                  <ul style={{ margin: '0' }}>
                    {
                      Object.entries(inventory[1]).map((item) => {
                        const itemName = item[0];

                        return (
                          <InventoryItem
                            key={itemName}
                            amount={item[1]}
                            name={itemName}
                            plotName={name}
                          />
                        );
                      })
                    }
                  </ul>
                </div>
              );
            }

            return null;
          })
        }
      </div>
    </>
  );
};

export default Inventory;