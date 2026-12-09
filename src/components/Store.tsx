import React from 'react';

import { useGame } from '../useGame';
import { RESOURCES, ResourceId, UPGRADES, UpgradeId } from '../game/config';
import { availableUpgrades, canAfford, upgradeGroup } from '../game/selectors';
import CostLabel from './CostLabel';

const UpgradeCard = ({ id }: { id: UpgradeId }) => {
  const { state, dispatch } = useGame();
  const def = UPGRADES[id];
  const affordable = canAfford(state, def.cost);
  return (
    <li
      className={affordable ? 'upgrade affordable' : 'upgrade'}
      data-testid={`upgrade-${id}`}
    >
      <div className="upgrade-name">{def.label}</div>
      <p className="upgrade-desc">{def.description}</p>
      <div className="upgrade-foot">
        <CostLabel cost={def.cost} />
        <button
          aria-label={`Buy ${def.label}`}
          className="btn-primary btn-small"
          data-testid={`buy-upgrade-${id}`}
          disabled={!affordable}
          onClick={() => dispatch({ type: 'BUY_UPGRADE', upgrade: id })}
          type="button"
        >
          Buy
        </button>
      </div>
    </li>
  );
};

const groupHeading = (id: ResourceId) =>
  id === 'crystalis'
    ? `${RESOURCES.crystalis.icon} Crystalis upgrades`
    : `${RESOURCES[id].icon} ${RESOURCES[id].label} upgrades`;

/** Upgrades whose prerequisites are met, grouped by what they cost. */
const Store = () => {
  const { state } = useGame();
  const upgrades = availableUpgrades(state);
  const groups = [...new Set(upgrades.map(upgradeGroup))];

  return (
    <section className="card store" data-testid="store">
      <h2 className="card-title">Upgrades</h2>
      {upgrades.length === 0 && (
        <p className="hint">Nothing to buy yet. Keep growing your garden.</p>
      )}
      {groups.map((group) => (
        <div key={group} data-testid={`upgrade-group-${group}`}>
          <h3 className="subhead">{groupHeading(group)}</h3>
          <ul className="upgrade-grid">
            {upgrades
              .filter((id) => upgradeGroup(id) === group)
              .map((id) => (
                <UpgradeCard key={id} id={id} />
              ))}
          </ul>
        </div>
      ))}
    </section>
  );
};

export default Store;
