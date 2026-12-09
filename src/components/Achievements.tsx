import React from 'react';

import { useGame } from '../useGame';
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_GARDEN_BONUS,
  ACHIEVEMENT_IDS,
} from '../game/config';
import { formatDuration } from '../game/format';
import ProgressBar from './ProgressBar';

const Achievements = () => {
  const { state, fmt } = useGame();
  const earned = new Set(state.achievements);
  const bonus = Math.round(
    state.achievements.length * ACHIEVEMENT_GARDEN_BONUS * 100
  );

  const stats: [string, string][] = [
    ['Time played', formatDuration(state.stats.timePlayed)],
    ['Clicks', fmt(state.stats.clicks)],
    ['Butterflies hatched', fmt(state.stats.butterfliesHatched)],
    ['Crystalis earned', fmt(state.stats.crystalisEarned)],
    ['Events seen', fmt(state.stats.eventsSeen)],
  ];

  return (
    <section className="card" data-testid="achievements">
      <h2 className="card-title">
        Achievements ({earned.size}/{ACHIEVEMENT_IDS.length})
      </h2>
      <ProgressBar
        value={earned.size}
        max={ACHIEVEMENT_IDS.length}
        tone="var(--butterfly)"
        label="Achievements earned"
      />
      <p className="hint">
        Each achievement adds 2% garden income (now +{bonus}%).
      </p>
      <ul className="achievement-grid">
        {ACHIEVEMENT_IDS.map((id) => (
          <li key={id} className={earned.has(id) ? 'earned' : 'locked'}>
            <span className="achievement-icon" aria-hidden>
              {earned.has(id) ? '🏆' : '🔒'}
            </span>
            <div>
              <div className="achievement-name">{ACHIEVEMENTS[id].label}</div>
              <small>{ACHIEVEMENTS[id].description}</small>
            </div>
          </li>
        ))}
      </ul>

      <h3 className="subhead">Stats</h3>
      <dl className="stats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default Achievements;
