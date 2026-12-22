import React from 'react';

import { useGame } from '../useGame';
import { RESOURCES } from '../game/config';
import { formatRate } from '../game/format';
import { MUSHROOMS } from '../game/mushrooms';
import { MUSHROOM_SPRITES } from '../game/mushroomSprites';
import {
  clusterLayout,
  mushroomBalance,
  ownedMushrooms,
} from '../game/selectors';
import Icon from './Icon';
import PixelSprite from './PixelSprite';

/** A mossy log where every mushroom kind you grow shows up. */
const MushroomGarden = () => {
  const { state } = useGame();
  const kinds = ownedMushrooms(state);
  if (kinds.length === 0) return null;
  const balance = mushroomBalance(state);
  const clusters = clusterLayout(kinds, state.jobs.forager);

  return (
    <section className="card mushroom-garden" data-testid="mushroom-garden">
      <div className="card-title-row">
        <h2 className="card-title">
          <Icon char={RESOURCES.mushrooms.icon} /> Mushroom Garden
        </h2>
        <span
          className={balance < 0 ? 'rate down' : 'rate up'}
          data-testid="mushroom-balance"
          title="Mushrooms gathered minus eaten"
        >
          {formatRate(balance)}/s
        </span>
        {state.hunger.starving && (
          <span className="badge hungry" data-testid="hungry-badge">
            Hungry!
          </span>
        )}
      </div>
      <div className="mushroom-scene" aria-hidden>
        {clusters.map((kind, i) => (
          <span
            key={i}
            className="mushroom-cluster"
            style={{ animationDelay: `${(i * 0.37) % 2.4}s` }}
          >
            <PixelSprite
              def={MUSHROOM_SPRITES[kind]}
              pixel={2}
              data={{ 'data-mushroom': kind }}
            />
          </span>
        ))}
      </div>
      <ul className="mushroom-kinds">
        {kinds.map((kind) => (
          <li
            key={kind}
            data-testid={`mushroom-kind-${kind}`}
            tabIndex={0}
            title={`${MUSHROOMS[kind].name} (${MUSHROOMS[kind].scientific}): ${MUSHROOMS[kind].fact}`}
          >
            <PixelSprite def={MUSHROOM_SPRITES[kind]} pixel={1} />
            <span>{MUSHROOMS[kind].name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default MushroomGarden;
