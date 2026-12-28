import React, { useState } from 'react';

import { useGame } from '../useGame';
import {
  RESOURCES,
  ResourceId,
  UPGRADES,
  UPGRADE_IDS,
  UpgradeId,
} from '../game/config';
import {
  UpgradeGroup,
  availableBlends,
  availableUpgrades,
  canAfford,
  upgradeGroup,
} from '../game/selectors';
import { IconText } from './Icon';
import CostLabel from './CostLabel';
import UpgradeTile from './UpgradeTile';

const UpgradeCard = ({ id }: { id: UpgradeId }) => {
  const { state, dispatch } = useGame();
  const def = UPGRADES[id];
  const affordable = canAfford(state, def.cost);
  return (
    <li
      className={affordable ? 'upgrade affordable' : 'upgrade'}
      data-testid={`upgrade-${id}`}
    >
      <div className="upgrade-head">
        <UpgradeTile id={id} />
        <div>
          <div className="upgrade-name">{def.label}</div>
          <p className="upgrade-desc">{def.description}</p>
        </div>
      </div>
      <div className="upgrade-foot">
        <CostLabel cost={def.cost} chips />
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
  id === 'blend'
    ? '🍯 Nectar blends'
    : id === 'craft'
      ? '🏺 Garden crafts: materials only, no Nectar'
      : id === 'wonder'
        ? '🛕 Shrine'
        : id === 'species'
          ? '🦋 Species upgrades'
          : id === 'mushroomKinds'
            ? `${RESOURCES.mushrooms.icon} Mushroom kinds`
            : id === 'crystalis'
              ? `${RESOURCES.crystalis.icon} Nectar upgrades`
              : `${RESOURCES[id as ResourceId].icon} ${RESOURCES[id as ResourceId].label} upgrades`;

/** A wonder's gift, species, mushroom kinds, then the rest in shop order. */
const GROUP_RANK: Partial<Record<UpgradeGroup, number>> = {
  wonder: 3,
  species: 2,
  craft: 1.7,
  blend: 1.5,
  mushroomKinds: 1,
};
const groupOrder = (a: UpgradeGroup, b: UpgradeGroup) =>
  (GROUP_RANK[b] ?? 0) - (GROUP_RANK[a] ?? 0);

/** Everything bought so far, grouped like the shop, collapsed by default. */
const OwnedUpgrades = () => {
  const { state } = useGame();
  const owned = UPGRADE_IDS.filter((id) => state.upgrades.includes(id));
  if (owned.length === 0) return null;
  const groups = [...new Set(owned.map(upgradeGroup))].sort(groupOrder);
  return (
    <details className="owned-upgrades" data-testid="owned-upgrades">
      <summary>Owned upgrades ({owned.length})</summary>
      {groups.map((group) => (
        <div key={group}>
          <h3 className="subhead">
            <IconText text={groupHeading(group)} />
          </h3>
          <ul className="owned-list">
            {owned
              .filter((id) => upgradeGroup(id) === group)
              .map((id) => (
                <li key={id} data-testid={`owned-${id}`}>
                  <UpgradeTile id={id} pixel={1} />
                  <span className="upgrade-name">
                    ✓ {UPGRADES[id].label}
                  </span>{' '}
                  <span className="upgrade-desc">
                    {UPGRADES[id].description}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </details>
  );
};

/** Nectar price, for sorting cheapest first. */
const price = (id: UpgradeId) => UPGRADES[id].cost.crystalis ?? 0;

/**
 * Upgrades whose prerequisites are met, grouped by what they cost. Species
 * upgrades come first, cheapest first, since they're the main ×2 boosts.
 */
const Store = () => {
  const { state, dispatch } = useGame();
  const [onlyAffordable, setOnlyAffordable] = useState(false);
  const available = availableUpgrades(state);
  const upgrades = (
    onlyAffordable
      ? available.filter((id) => canAfford(state, UPGRADES[id].cost))
      : available
  ).sort((a, b) => price(a) - price(b));
  const groups = [...new Set(upgrades.map(upgradeGroup))].sort(groupOrder);
  const affordsBlend = availableBlends(state).some((id) =>
    canAfford(state, UPGRADES[id].cost)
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
        <p className="hint">
          Nothing to buy right now. New upgrades turn up as your garden grows.
        </p>
      )}
      {available.length > 0 && upgrades.length === 0 && (
        <p className="hint">Nothing affordable right now.</p>
      )}
      {groups.map((group) => (
        <div key={group} data-testid={`upgrade-group-${group}`}>
          <div className="card-title-row">
            <h3 className="subhead">
              <IconText text={groupHeading(group)} />
            </h3>
            {group === 'blend' && (
              <button
                className="btn-small"
                data-testid="buy-blends"
                disabled={!affordsBlend}
                onClick={() => dispatch({ type: 'BUY_BLENDS' })}
                type="button"
              >
                Buy all you can
              </button>
            )}
          </div>
          <ul className="upgrade-grid">
            {upgrades
              .filter((id) => upgradeGroup(id) === group)
              .map((id) => (
                <UpgradeCard key={id} id={id} />
              ))}
          </ul>
        </div>
      ))}
      <OwnedUpgrades />
    </section>
  );
};

export default Store;
