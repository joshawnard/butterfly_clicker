import React from 'react';

import { useGame } from '../useGame';
import { RESOURCES, ResourceId } from '../game/config';
import { DEITIES } from '../game/deities';
import { formatDuration } from '../game/format';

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
      <strong>While you were away ({formatDuration(summary.seconds)})…</strong>
      <ul>
        {gained.map(([id, amount]) => (
          <li key={id}>
            {RESOURCES[id].icon} +{fmt(amount)} {RESOURCES[id].label}
          </li>
        ))}
        {summary.butterfliesHatched >= 1 && (
          <li>🦋 {fmt(summary.butterfliesHatched)} butterflies hatched</li>
        )}
        {(summary.overwintered ?? 0) >= 1 && (
          <li data-testid="offline-overwintered">
            🌸 {fmt(summary.overwintered!)} overwintered chrysalises opened
            together: Mass Emergence!
          </li>
        )}
        {(summary.gnomesLeft ?? 0) > 0 && (
          <li className="warn">
            🍄 {summary.gnomesLeft} hungry{' '}
            {summary.gnomesLeft === 1 ? 'gnome' : 'gnomes'} left the village
          </li>
        )}
        {(summary.wonderBuilt ?? 0) >= 0.001 && state.devotion.deity && (
          <li data-testid="offline-wonder">
            🏗️ Builders raised the {DEITIES[state.devotion.deity].wonder}{' '}
            {(summary.wonderBuilt! * 100).toFixed(1)}%
          </li>
        )}
        {gained.length === 0 && summary.butterfliesHatched < 1 && (
          <li>Nothing much happened.</li>
        )}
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
