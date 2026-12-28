import React, { useState } from 'react';

import { useGame } from '../useGame';
import { seasonReward } from '../game/config';
import { DEITIES } from '../game/deities';
import { GARDEN_DEITIES } from '../game/deitySprites';
import { DEITY_VISIT, DeityVisit, deityVisit } from '../game/deityVisits';
import { seasonsWith } from '../game/selectors';
import SpriteImg from './SpriteImg';

const Visit = ({ deity, since, reward }: DeityVisit & { reward: string }) => {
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
        <span>Season reward, kept forever: {reward}</span>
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
  if (!visit) return null;
  const { description } = seasonReward(
    visit.deity,
    seasonsWith(state, visit.deity)
  );
  return <Visit key={visit.turn} {...visit} reward={description} />;
};

export default DeityVisitor;
