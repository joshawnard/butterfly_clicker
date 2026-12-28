import React from 'react';

import { useGame } from '../useGame';
import {
  ACHIEVEMENTS,
  ACHIEVEMENT_GROUPS,
  ACHIEVEMENT_IDS,
} from '../game/config';
import { DEITIES } from '../game/deities';
import { formatDuration } from '../game/format';
import { achievementBonus } from '../game/selectors';
import AchievementBadge from './AchievementBadge';
import FieldGuide from './FieldGuide';
import ProgressBar from './ProgressBar';

const Achievements = () => {
  const { state, fmt } = useGame();
  const earned = new Set(state.achievements);
  const bonus = Math.round(achievementBonus(state) * 100);

  const stats: [string, string][] = [
    ['Time played', formatDuration(state.stats.timePlayed)],
    ['Clicks', fmt(state.stats.clicks)],
    ['Butterflies hatched', fmt(state.stats.butterfliesHatched)],
    ['Nectar earned', fmt(state.stats.crystalisEarned)],
    ['Rare sightings', fmt(state.stats.sightingsClicked)],
    ['Events seen', fmt(state.stats.eventsSeen)],
  ];

  if (state.seasons.count > 0) {
    stats.push(
      ['Season', fmt(state.seasons.count + 1)],
      [
        'Lasting blessings',
        state.seasons.blessings.map((d) => DEITIES[d].name).join(', '),
      ]
    );
  }

  return (
    <>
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
          The first milestones add 2% garden income each, the rest 1% (now +
          {bonus}%).
        </p>
        {ACHIEVEMENT_GROUPS.map((group) => {
          const ids = ACHIEVEMENT_IDS.filter(
            (id) => ACHIEVEMENTS[id].group === group.id
          );
          const got = ids.filter((id) => earned.has(id)).length;
          return (
            <details
              key={group.id}
              className="achievement-group"
              data-testid={`achievement-group-${group.id}`}
              open={group.id === 'milestones'}
            >
              <summary>
                {group.label}{' '}
                <span className="muted">
                  {got}/{ids.length}
                </span>
              </summary>
              <ul className="achievement-grid">
                {ids.map((id) => (
                  <li key={id} className={earned.has(id) ? 'earned' : 'locked'}>
                    <AchievementBadge id={id} earned={earned.has(id)} />
                    <div>
                      <div className="achievement-name">
                        {ACHIEVEMENTS[id].label}
                      </div>
                      <small>{ACHIEVEMENTS[id].description}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </details>
          );
        })}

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
      <FieldGuide />
    </>
  );
};

export default Achievements;
