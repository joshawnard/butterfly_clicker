import React, { useState } from 'react';

import { useGame } from '../useGame';
import { SEASON_BLESSINGS } from '../game/config';
import { DEITIES } from '../game/deities';
import { GARDEN_DEITIES } from '../game/deitySprites';
import { DEITY_VISIT, DeityVisit, deityVisit } from '../game/deityVisits';
import SpriteImg from './SpriteImg';

const Visit = ({ deity, since }: DeityVisit) => {
  // Where the walk had got to when the garden came into view.
  const [from] = useState(since);
  const { name, title } = DEITIES[deity];
  return (
    <>
      <div
        className="deity-stroll deity-visit"
        style={
          {
            '--stay': `${DEITY_VISIT.staySec}s`,
            '--from': `${-from}s`,
          } as React.CSSProperties
        }
      >
        <button
          aria-describedby="deity-visit-tip"
          aria-label={`${name}, ${title}, visiting`}
          className={`garden-deity garden-deity-${deity}`}
          data-testid="visiting-deity"
          type="button"
        >
          <SpriteImg def={GARDEN_DEITIES[deity]} pixel={6} />
        </button>
      </div>
      <span className="fairy-tip deity-tip" id="deity-visit-tip" role="tooltip">
        <strong>{name} has come to visit</strong>
        <span>
          Their lasting blessing is always with you:{' '}
          {SEASON_BLESSINGS[deity].description}
        </span>
      </span>
    </>
  );
};

/** A deity from a past season, dropping by to see how the garden's doing. */
const DeityVisitor = () => {
  const { state } = useGame();
  const visit = deityVisit(
    state.seasons.blessings,
    state.devotion.deity,
    state.stats.timePlayed
  );
  return visit && <Visit key={visit.turn} {...visit} />;
};

export default DeityVisitor;
