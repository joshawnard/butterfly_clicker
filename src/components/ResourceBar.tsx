import React from 'react';

import { useGame } from '../useGame';
import { BASE_RESOURCE_IDS, BaseResourceId, RESOURCES } from '../game/config';
import { formatRate } from '../game/format';
import { clickPower, resourceCap, resourceRates } from '../game/selectors';

const ResourceRow = ({ id }: { id: BaseResourceId }) => {
  const { state, dispatch, fmt } = useGame();
  const { label, icon } = RESOURCES[id];
  const amount = state.resources[id];
  const cap = resourceCap(state, id);
  const rate = resourceRates(state)[id];
  const full = amount >= cap;

  return (
    <div className="resource-row" data-testid={`resource-${id}`}>
      <span className="resource-icon">{icon}</span>
      <span>
        {label}: {fmt(amount)}
      </span>
      <small className={full ? 'resource-cap full' : 'resource-cap'}>
        / {fmt(cap)}
        {full && ' full'}
      </small>
      <small className="resource-rate">{formatRate(rate)}/s</small>
      <button
        className="mine-btn"
        onClick={() => dispatch({ type: 'MINE', resource: id })}
        type="button"
      >
        Mine {label}
      </button>
    </div>
  );
};

const DevTools = () => {
  const { dispatch } = useGame();
  return (
    <details className="dev-tools">
      <summary>Dev tools</summary>
      {BASE_RESOURCE_IDS.map((id) => (
        <button
          key={id}
          onClick={() =>
            dispatch({ type: 'CHEAT', resource: id, amount: 10_000 })
          }
          type="button"
        >
          Get {RESOURCES[id].label}!
        </button>
      ))}
      <button onClick={() => dispatch({ type: 'TICK', dt: 600 })} type="button">
        Skip 10 minutes
      </button>
    </details>
  );
};

const ResourceBar = () => {
  const { state, fmt } = useGame();
  return (
    <section className="panel resource-bar" data-testid="resource-bar">
      <h3>Resources</h3>
      {BASE_RESOURCE_IDS.map((id) => (
        <ResourceRow key={id} id={id} />
      ))}
      <small className="hint">
        Each click mines {fmt(clickPower(state))} {RESOURCES.crystalis.label}
      </small>
      {import.meta.env.DEV && <DevTools />}
    </section>
  );
};

export default ResourceBar;
