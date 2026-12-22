import React from 'react';

import { useGame } from '../useGame';
import {
  MATERIAL_PAIRS,
  RESOURCES,
  ResourceId,
  UPGRADES,
} from '../game/config';
import { formatDuration, formatRate } from '../game/format';
import {
  isDiscovered,
  resourceCap,
  resourceRates,
  storageOutlook,
} from '../game/selectors';
import Icon from './Icon';
import ProgressBar from './ProgressBar';
import { SOON_SEC } from './RateChip';

/** One good as a small tile. Its room and what's ahead are in the tooltip. */
const MaterialTile = ({ id }: { id: ResourceId }) => {
  const { state, fmt } = useGame();
  const cap = resourceCap(state, id);
  const rate = resourceRates(state)[id];
  const outlook = storageOutlook(state, id);
  const soon = outlook.kind === 'draining' && outlook.seconds < SOON_SEC;
  const full = outlook.kind === 'full';
  const { label, icon, kind } = RESOURCES[id];
  const ahead =
    outlook.kind === 'filling'
      ? `full in ${formatDuration(outlook.seconds)}`
      : outlook.kind === 'draining'
        ? `empty in ${formatDuration(outlook.seconds)}`
        : full
          ? 'full'
          : '';
  const dir = rate > 1e-9 ? 'up' : rate < -1e-9 ? 'down' : '';
  return (
    <div
      className="material"
      data-testid={`material-${id}`}
      title={[
        `${label}: ${fmt(state.resources[id])} / ${fmt(cap)}`,
        `${formatRate(rate)}/s`,
        ahead,
      ]
        .filter(Boolean)
        .join(' · ')}
    >
      <span className="material-name">
        <span aria-hidden>
          <Icon char={icon} />
        </span>{' '}
        {label}
      </span>
      <span className="material-count">
        <strong className="material-amount">{fmt(state.resources[id])}</strong>
        <span className="sr-only"> / {fmt(cap)}</span>
        {full ? (
          <span className="material-rate is-full">full</span>
        ) : (
          <span className={`material-rate ${dir}`} data-testid={`rate-${id}`}>
            {formatRate(rate)}/s
          </span>
        )}
      </span>
      <ProgressBar
        value={state.resources[id]}
        max={cap}
        tone={
          soon
            ? 'var(--warn)'
            : kind === 'raw'
              ? 'var(--muted)'
              : 'var(--accent)'
        }
        label={`${label} storage`}
      />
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
            <MaterialTile id={raw} />
            {isDiscovered(state, refined) ? (
              <MaterialTile id={refined} />
            ) : (
              <p className="material-locked">
                <Icon char={RESOURCES[refined].icon} />{' '}
                {RESOURCES[refined].label}: learn {UPGRADES[craft].label}
              </p>
            )}
          </li>
        ))}
      </ul>
      {/* Explained until you've learned your first craft. */}
      {!MATERIAL_PAIRS.some(({ refined }) => isDiscovered(state, refined)) && (
        <p className="hint">
          Gathering by hand sometimes turns up raw goods. Gnomes can collect
          them too, and workshops refine them.
        </p>
      )}
    </section>
  );
};

export default MaterialsPanel;
