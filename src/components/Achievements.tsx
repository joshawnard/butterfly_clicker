import React from 'react';

import { useGame } from '../useGame';
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_GARDEN_BONUS,
  ACHIEVEMENT_IDS,
} from '../game/config';
import { formatDuration } from '../game/format';

const Achievements = () => {
  const { state, fmt } = useGame();
  const earned = new Set(state.achievements);
  const bonus = Math.round(
    state.achievements.length * ACHIEVEMENT_GARDEN_BONUS * 100
  );

  return (
    <details className="panel" data-testid="achievements">
      <summary>
        Achievements ({earned.size}/{ACHIEVEMENT_IDS.length}) · Stats
      </summary>
      <p>
        <small>Each achievement adds 2% garden income (now +{bonus}%).</small>
      </p>
      <ul className="achievements">
        {ACHIEVEMENT_IDS.map((id) => (
          <li
            key={id}
            className={earned.has(id) ? 'earned' : 'locked'}
            title={ACHIEVEMENTS[id].description}
          >
            {earned.has(id) ? '🏆' : '🔒'} {ACHIEVEMENTS[id].label}
            <small> {ACHIEVEMENTS[id].description}</small>
          </li>
        ))}
      </ul>
      <h4>Stats</h4>
      <ul className="stats">
        <li>Time played: {formatDuration(state.stats.timePlayed)}</li>
        <li>Clicks: {fmt(state.stats.clicks)}</li>
        <li>Butterflies hatched: {fmt(state.stats.butterfliesHatched)}</li>
        <li>Crystalis earned: {fmt(state.stats.crystalisEarned)}</li>
        <li>Events seen: {fmt(state.stats.eventsSeen)}</li>
      </ul>
    </details>
  );
};

export default Achievements;
