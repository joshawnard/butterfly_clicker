import { useGame } from '../useGame';
import { SEASON, SEASON_BLESSINGS } from '../game/config';
import { DEITIES, DEITY_IDS } from '../game/deities';
import WonderSprite from './WonderSprite';

/**
 * What lasts from one season to the next: each deity's wonder and blessing,
 * whether you have them, and what the seasons themselves have added. Shown
 * once there's something to show.
 */
const SeasonRecord = () => {
  const { state } = useGame();
  const { count, blessings } = state.seasons;
  const { wondersBuilt } = state.devotion;
  if (count === 0 && wondersBuilt.length === 0) return null;
  const income = Number(((1 + SEASON.gardenIncome) ** count).toFixed(2));
  return (
    <section className="card season-record" data-testid="season-record">
      <div className="card-title-row">
        <h2 className="card-title">🌱 Wonders and lasting blessings</h2>
        <span className="muted">Season {count + 1}</span>
      </div>
      <p className="hint">
        These stay with you through every new season, whichever deity you
        follow. Deities whose blessing you keep visit the garden now and then.
      </p>
      {count > 0 && (
        <p data-testid="season-income">
          <strong>
            {count} {count === 1 ? 'season' : 'seasons'} finished:
          </strong>{' '}
          garden income ×{income}
        </p>
      )}
      <ul className="season-gifts">
        {DEITY_IDS.map((id) => {
          const { name, wonder } = DEITIES[id];
          const built = wondersBuilt.includes(id);
          const blessed = blessings.includes(id);
          return (
            <li
              key={id}
              className={blessed ? 'is-yours' : undefined}
              data-testid={`season-gift-${id}`}
            >
              <span
                className={built ? 'gift-wonder' : 'gift-wonder is-unbuilt'}
              >
                <WonderSprite deity={id} pixel={2} progress={1} />
              </span>
              <div>
                <strong>{name}&apos;s blessing</strong>{' '}
                <span className={blessed ? 'gift-got' : 'muted'}>
                  {blessed ? '✓ Yours for good' : 'Not yet'}
                </span>
                <div>{SEASON_BLESSINGS[id].description}</div>
                <small className="hint">
                  {wonder}: {built ? 'built' : 'not built yet'}.
                  {!blessed && ` Finish a season with ${name} to earn this.`}
                </small>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default SeasonRecord;
