import React from 'react';

import { useGame } from '../useGame';
import { DEITY_KINDS, EVENTS, deityEvent } from '../game/config';
import { DEITIES } from '../game/deities';
import { GARDEN_DEITIES } from '../game/deitySprites';
import { formatDuration } from '../game/format';
import SpriteImg from './SpriteImg';

/**
 * The deity you follow, looming up from behind the Flower Garden and now and
 * then strolling along the horizon. Point at them or tap for what they're
 * doing; they light up while their own event is on.
 */
const GardenDeity = () => {
  const { state } = useGame();
  const { deity } = state.devotion;
  if (!deity) return null;
  const { name, title } = DEITIES[deity];
  const event = EVENTS[deityEvent(deity)];
  const active = state.events.active.find((e) => e.id === event.id);
  return (
    <>
      <div className="deity-stroll">
        <button
          aria-describedby="garden-deity-tip"
          aria-label={`${name}, ${title}`}
          className={`garden-deity garden-deity-${deity}${active ? ' is-active' : ''}`}
          data-testid="garden-deity"
          type="button"
        >
          <SpriteImg def={GARDEN_DEITIES[deity]} pixel={6} />
        </button>
      </div>
      <span
        className="fairy-tip deity-tip"
        id="garden-deity-tip"
        role="tooltip"
      >
        <strong>
          {name}, {title}
        </strong>
        <span>While you follow: {DEITY_KINDS[deity].blessing}</span>
        {active ? (
          <span>
            <strong>{event.label}</strong> · {formatDuration(active.remaining)}{' '}
            left. {event.blessingHint}
          </span>
        ) : (
          <span>
            Now and then: <strong>{event.label}</strong>. {event.blessingHint}
          </span>
        )}
      </span>
    </>
  );
};

export default GardenDeity;
