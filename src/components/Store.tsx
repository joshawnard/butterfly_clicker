import React, { useState } from 'react';

import { useGame } from '../useGame';
import { RESOURCES, ResourceId, UPGRADES, UpgradeId } from '../game/config';
import {
  UpgradeGroup,
  availableUpgrades,
  canAfford,
  upgradeGroup,
} from '../game/selectors';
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

const groupHeading = (id: UpgradeGroup) =>
  id === 'species'
    ? '🦋 Species upgrades'
    : id === 'crystalis'
      ? `${RESOURCES.crystalis.icon} Crystalis upgrades`
      : `${RESOURCES[id as ResourceId].icon} ${RESOURCES[id as ResourceId].label} upgrades`;

/** Crystalis price, for sorting cheapest first. */
const price = (id: UpgradeId) => UPGRADES[id].cost.crystalis ?? 0;

/**
 * Upgrades whose prerequisites are met, grouped by what they cost. Species
 * upgrades come first, cheapest first, since they're the main ×2 boosts.
 */
const Store = () => {
  const { state } = useGame();
  const [onlyAffordable, setOnlyAffordable] = useState(false);
  const available = availableUpgrades(state);
  const upgrades = (
    onlyAffordable
      ? available.filter((id) => canAfford(state, UPGRADES[id].cost))
      : available
  ).sort((a, b) => price(a) - price(b));
  const groups = [...new Set(upgrades.map(upgradeGroup))].sort(
    (a, b) => Number(b === 'species') - Number(a === 'species')
  );

  return (
    <section className="card store" data-testid="store">
      <div className="card-title-row">
        <h2 className="card-title">Upgrades</h2>
        <label className="toggle">
          <input
            checked={onlyAffordable}
            onChange={(e) => setOnlyAffordable(e.target.checked)}
            type="checkbox"
          />{' '}
          Only affordable
        </label>
      </div>
      {available.length === 0 && (
        <p className="hint">Nothing to buy yet. Keep growing your garden.</p>
      )}
      {available.length > 0 && upgrades.length === 0 && (
        <p className="hint">Nothing affordable right now.</p>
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
