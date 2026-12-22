import React from 'react';

import { useGame } from '../useGame';
import { RESOURCES } from '../game/config';
import { formatRate } from '../game/format';
import { MUSHROOMS } from '../game/mushrooms';
import { MUSHROOM_SPRITES } from '../game/mushroomSprites';
import { mushroomBalance, ownedMushrooms } from '../game/selectors';
import Icon from './Icon';
import PixelSprite from './PixelSprite';

/** The village's food, and field notes on each kind growing in its woods. */
const MushroomGarden = () => {
  const { state } = useGame();
  const kinds = ownedMushrooms(state);
  if (kinds.length === 0) return null;
  const balance = mushroomBalance(state);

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
      <ul className="mushroom-kinds">
        {kinds.map((kind) => (
          <li
            key={kind}
            data-testid={`mushroom-kind-${kind}`}
            title={`${MUSHROOMS[kind].name} (${MUSHROOMS[kind].scientific})`}
          >
            <PixelSprite def={MUSHROOM_SPRITES[kind]} pixel={2} />
            <span>
              {MUSHROOMS[kind].name}
              <small>{MUSHROOMS[kind].fact}</small>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default MushroomGarden;
