import React from 'react';

import { useGame } from '../useGame';
import { RESOURCES, ResourceId } from '../game/config';
import { DEITIES } from '../game/deities';
import { formatDuration } from '../game/format';
import { SLEEPING_GNOME } from '../game/villageSprites';
import Icon from './Icon';
import SpriteImg from './SpriteImg';

const OfflineBanner = () => {
  const { state, dispatch, fmt } = useGame();
  const summary = state.offlineSummary;
  if (!summary) return null;

  const gained = Object.entries(summary.gained) as [ResourceId, number][];

  return (
    <div
      className="offline-banner"
      role="dialog"
      aria-label="While you were away"
    >
      <div className="offline-head">
        <SpriteImg def={SLEEPING_GNOME} />
        <strong>
          While you were away ({formatDuration(summary.seconds)})…
        </strong>
      </div>
      <ul>
        {gained.map(([id, amount]) => (
          <li key={id}>
            <Icon char={RESOURCES[id].icon} /> +{fmt(amount)}{' '}
            {RESOURCES[id].label}
          </li>
        ))}
        {summary.butterfliesHatched >= 1 && (
          <li>
            <Icon char="🦋" /> {fmt(summary.butterfliesHatched)} butterflies
            hatched
          </li>
        )}
        {(summary.overwintered ?? 0) >= 1 && (
          <li data-testid="offline-overwintered">
            🌸 {fmt(summary.overwintered!)} overwintered chrysalises opened
            together: Mass Emergence!
          </li>
        )}
        {summary.goldenRipe && (
          <li data-testid="offline-golden">
            <Icon char="✨" /> The golden chrysalis is ripe!
          </li>
        )}
        {summary.monarchsReached && (
          <li data-testid="offline-monarchs">
            <Icon char="🧭" /> Your Monarchs reached {summary.monarchsReached}!
          </li>
        )}
        {summary.traderCame && (
          <li data-testid="offline-trader">
            <Icon char="🍄" /> The trader is back with something rare!
          </li>
        )}
        {(summary.gnomesLeft ?? 0) > 0 && (
          <li className="warn">
            <Icon char="🍄" /> {summary.gnomesLeft} hungry{' '}
            {summary.gnomesLeft === 1 ? 'gnome' : 'gnomes'} left the village
          </li>
        )}
        {(summary.wonderBuilt ?? 0) >= 0.001 && state.devotion.deity && (
          <li data-testid="offline-wonder">
            🏗️ Builders raised the {DEITIES[state.devotion.deity].wonder}{' '}
            {(summary.wonderBuilt! * 100).toFixed(1)}%
          </li>
        )}
        {gained.length === 0 &&
          summary.butterfliesHatched < 1 &&
          !summary.goldenRipe &&
          !summary.monarchsReached &&
          !summary.traderCame && <li>Nothing much happened.</li>}
      </ul>
      <button
        onClick={() => dispatch({ type: 'DISMISS_OFFLINE' })}
        type="button"
      >
        Nice
      </button>
    </div>
  );
};

export default OfflineBanner;
