import React from 'react';

import { useGame } from '../useGame';
import { BUILDINGS, BuildingDef, BuildingId } from '../game/config';
import { availableBuildings, buildingCost, canAfford } from '../game/selectors';
import { BUILDING_SPRITES } from '../game/isoSprites';
import CostLabel from './CostLabel';
import SpriteImg from './SpriteImg';

const CATEGORIES: { id: BuildingDef['category']; label: string }[] = [
  { id: 'garden', label: 'Garden' },
  { id: 'housing', label: 'Housing' },
  { id: 'storage', label: 'Storage' },
  { id: 'workshop', label: 'Workshops' },
];

const BuildingRow = ({ id }: { id: BuildingId }) => {
  const { state, dispatch } = useGame();
  const def = BUILDINGS[id];
  const cost = buildingCost(state, id);
  return (
    <tr data-testid={`building-${id}`}>
      <td>
        <div className="with-sprite">
          <span className="building-sprite">
            <SpriteImg def={BUILDING_SPRITES[id]} />
          </span>
          <div>
            <div>
              {def.label} <small>×{state.buildings[id]}</small>
            </div>
            <small>{def.description}</small>
          </div>
        </div>
      </td>
      <td>
        <CostLabel cost={cost} chips />
      </td>
      <td>
        <div className="build-buttons">
          <button
            aria-label={`Build ${def.label}`}
            disabled={!canAfford(state, cost)}
            onClick={() => dispatch({ type: 'BUILD', building: id })}
            type="button"
          >
            Build
          </button>
          {def.category === 'storage' && (
            <>
              <button
                aria-label={`Build 10 ${def.label}`}
                className="build-bulk"
                disabled={!canAfford(state, cost)}
                onClick={() =>
                  dispatch({ type: 'BUILD', building: id, count: 10 })
                }
                title="Build up to 10"
                type="button"
              >
                ×10
              </button>
              <button
                aria-label={`Build as many ${def.label} as you can afford`}
                className="build-bulk"
                disabled={!canAfford(state, cost)}
                onClick={() =>
                  dispatch({ type: 'BUILD', building: id, count: Infinity })
                }
                title="Build as many as you can afford"
                type="button"
              >
                Max
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
};

const Buildings = () => {
  const { state } = useGame();
  const available = availableBuildings(state);
  if (available.length === 0) return null;

  return (
    <section className="card" data-testid="buildings">
      <h2 className="card-title">Buildings</h2>
      {CATEGORIES.map(({ id, label }) => {
        const rows = available.filter((b) => BUILDINGS[b].category === id);
        if (rows.length === 0) return null;
        return (
          <div key={id}>
            <h3 className="subhead">{label}</h3>
            <table className="table">
              <tbody>
                {rows.map((b) => (
                  <BuildingRow key={b} id={b} />
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </section>
  );
};

export default Buildings;
