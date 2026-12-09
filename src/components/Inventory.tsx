import React from 'react';

import { useGame } from '../useGame';
import { PLOT_IDS } from '../game/config';
import InventoryItem from './InventoryItem';

const Inventory = () => {
  const { state } = useGame();
  const unlocked = PLOT_IDS.filter((id) => state.plots[id].unlocked);

  return (
    <section className="panel inventory" data-testid="inventory">
      <h3>Inventory</h3>
      {unlocked.length === 0 && <small className="hint">Nothing yet.</small>}
      {unlocked.map((plot) => (
        <div key={plot} className="inventory-section">
          <h4>{plot}</h4>
          <ul>
            <InventoryItem
              amount={state.plots[plot].seeds}
              name="seeds"
              plotName={plot}
            />
          </ul>
        </div>
      ))}
    </section>
  );
};

export default Inventory;
