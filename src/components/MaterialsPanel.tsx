import React from 'react';

import { useGame } from '../useGame';
import { RESOURCES } from '../game/config';
import { formatRate } from '../game/format';
import {
  discoveredMaterials,
  resourceCap,
  resourceRates,
} from '../game/selectors';
import ProgressBar from './ProgressBar';

const MaterialsPanel = () => {
  const { state, fmt } = useGame();
  const materials = discoveredMaterials(state);
  if (materials.length === 0) return null;
  const rates = resourceRates(state);

  return (
    <section className="card" data-testid="materials">
      <h2 className="card-title">Materials</h2>
      <ul className="material-list">
        {materials.map((id) => {
          const cap = resourceCap(state, id);
          const raw = RESOURCES[id].kind === 'raw';
          return (
            <li key={id} data-testid={`material-${id}`}>
              <div className="material-row">
                <span aria-hidden>{RESOURCES[id].icon}</span>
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
                  tone={raw ? 'var(--muted)' : 'var(--accent)'}
                  label={`${RESOURCES[id].label} storage`}
                />
                <small className={rates[id] > 0 ? 'rate up' : 'rate'}>
                  {formatRate(rates[id])}/s
                </small>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="hint">
        Raw goods are only useful once gnomes refine them in a workshop.
      </p>
    </section>
  );
};

export default MaterialsPanel;
