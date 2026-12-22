import React from 'react';

import { useGame } from '../useGame';
import {
  MATERIAL_PAIRS,
  RESOURCES,
  ResourceId,
  UPGRADES,
} from '../game/config';
import { isDiscovered, resourceCap, storageOutlook } from '../game/selectors';
import Icon from './Icon';
import ProgressBar from './ProgressBar';
import RateChip, { SOON_SEC } from './RateChip';

const MaterialRow = ({ id }: { id: ResourceId }) => {
  const { state, fmt } = useGame();
  const cap = resourceCap(state, id);
  const outlook = storageOutlook(state, id);
  const drainingSoon =
    outlook.kind === 'draining' && outlook.seconds < SOON_SEC;
  const raw = RESOURCES[id].kind === 'raw';
  return (
    <div className="material" data-testid={`material-${id}`}>
      <div className="material-row">
        <span aria-hidden>
          <Icon char={RESOURCES[id].icon} />
        </span>
        <span className="material-name">
          {RESOURCES[id].label}
          {raw && <small className="tag"> (raw)</small>}
        </span>
        <span className="material-amount">
          {fmt(state.resources[id])} / {fmt(cap)}
        </span>
      </div>
      <div className="material-sub">
        <ProgressBar
          value={state.resources[id]}
          max={cap}
          tone={
            drainingSoon
              ? 'var(--warn)'
              : raw
                ? 'var(--muted)'
                : 'var(--accent)'
          }
          label={`${RESOURCES[id].label} storage`}
        />
        <RateChip id={id} />
      </div>
    </div>
  );
};

/**
 * Raw goods turn up from gathering by hand from the start; gnomes can collect them
 * once their discovery is bought. Each raw good sits with the refined good
 * its workshop makes, which appears once that workshop's craft is learned.
 */
const MaterialsPanel = () => {
  const { state } = useGame();
  return (
    <section className="card" data-testid="materials">
      <h2 className="card-title">Materials</h2>
      <ul className="material-list">
        {MATERIAL_PAIRS.map(({ raw, refined, craft }) => (
          <li
            key={raw}
            className="material-pair"
            data-testid={`material-pair-${raw}`}
          >
            <MaterialRow id={raw} />
            {isDiscovered(state, refined) ? (
              <MaterialRow id={refined} />
            ) : (
              <p className="material-locked">
                ↳ <Icon char={RESOURCES[refined].icon} />{' '}
                {RESOURCES[refined].label}: learn {UPGRADES[craft].label}
              </p>
            )}
          </li>
        ))}
      </ul>
      <p className="hint">
        Gathering by hand sometimes turns up raw goods. Gnomes can collect them
        too, and workshops refine them.
      </p>
    </section>
  );
};

export default MaterialsPanel;
