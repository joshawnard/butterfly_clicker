import React from 'react';

import { useGame } from '../useGame';
import { RESOURCES } from '../game/config';
import { formatRate } from '../game/format';
import {
  discoveredMaterials,
  resourceCap,
  resourceRates,
} from '../game/selectors';

const MaterialsPanel = () => {
  const { state, fmt } = useGame();
  const materials = discoveredMaterials(state);
  if (materials.length === 0) return null;
  const rates = resourceRates(state);

  return (
    <section className="panel" data-testid="materials">
      <h3>Materials</h3>
      <table className="table">
        <tbody>
          {materials.map((id) => (
            <tr key={id} data-testid={`material-${id}`}>
              <td>
                {RESOURCES[id].icon} {RESOURCES[id].label}
                {RESOURCES[id].kind === 'raw' && <small> (raw)</small>}
              </td>
              <td>
                {fmt(state.resources[id])} / {fmt(resourceCap(state, id))}
              </td>
              <td>
                <small>{formatRate(rates[id])}/s</small>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <small className="hint">
        Raw goods are only useful once gnomes refine them in a workshop.
      </small>
    </section>
  );
};

export default MaterialsPanel;
