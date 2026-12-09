import React from 'react';

import { useGame } from '../useGame';
import {
  PLOT_IDS,
  RESOURCES,
  ResourceId,
  UPGRADES,
  UpgradeId,
} from '../game/config';
import {
  availableUpgrades,
  canAfford,
  seedCost,
  upgradeGroup,
} from '../game/selectors';
import formatInventoryItemName from '../utils/formatInventoryItemName';
import CostLabel from './CostLabel';

const UpgradeRow = ({ id }: { id: UpgradeId }) => {
  const { state, dispatch } = useGame();
  const def = UPGRADES[id];
  return (
    <tr data-testid={`upgrade-${id}`}>
      <td>
        <div>{def.label}</div>
        <small>{def.description}</small>
      </td>
      <td>
        <CostLabel cost={def.cost} />
      </td>
      <td>
        <button
          aria-label={`Buy ${def.label}`}
          data-testid={`buy-upgrade-${id}`}
          disabled={!canAfford(state, def.cost)}
          onClick={() => dispatch({ type: 'BUY_UPGRADE', upgrade: id })}
          type="button"
        >
          Buy
        </button>
      </td>
    </tr>
  );
};

const groupHeading = (id: ResourceId) =>
  id === 'crystalis' ? 'Upgrades' : `${RESOURCES[id].label} upgrades`;

const Store = () => {
  const { state, dispatch } = useGame();
  const seeds = PLOT_IDS.filter((id) => state.plots[id].unlocked);
  const upgrades = availableUpgrades(state);
  const groups = [...new Set(upgrades.map(upgradeGroup))];

  return (
    <section className="panel store" data-testid="store">
      <h3>Store</h3>

      {seeds.length > 0 && (
        <>
          <h4>Seeds</h4>
          <table className="table">
            <tbody>
              {seeds.map((plot) => {
                const cost = seedCost(state, plot);
                return (
                  <tr key={plot}>
                    <td>{formatInventoryItemName(`${plot}.seeds`)}</td>
                    <td>
                      <CostLabel cost={cost} />
                    </td>
                    <td>
                      <button
                        data-testid={`buy-item-${plot}.seeds`}
                        disabled={!canAfford(state, cost)}
                        onClick={() => dispatch({ type: 'BUY_SEED', plot })}
                        type="button"
                      >
                        Buy
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      )}

      {groups.map((group) => (
        <div key={group} data-testid={`upgrade-group-${group}`}>
          <h4>{groupHeading(group)}</h4>
          <table className="table">
            <tbody>
              {upgrades
                .filter((id) => upgradeGroup(id) === group)
                .map((id) => (
                  <UpgradeRow key={id} id={id} />
                ))}
            </tbody>
          </table>
        </div>
      ))}

      {seeds.length === 0 && upgrades.length === 0 && (
        <small className="hint">Unlock a plot to start shopping.</small>
      )}
    </section>
  );
};

export default Store;
