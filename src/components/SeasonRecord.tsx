import { useGame } from '../useGame';
import { SEASON, seasonReward } from '../game/config';
import { DEITIES, DEITY_IDS } from '../game/deities';
import {
  RARE_POSTCARD_IDS,
  STOP_IDS,
  postcardIncome,
} from '../game/journeyRoute';
import { KEEPSAKE_IDS, isResident } from '../game/rareGoods';
import { seasonsWith } from '../game/selectors';
import WonderSprite from './WonderSprite';

/**
 * What lasts from one season to the next: each deity's wonder and season
 * reward, whether you have them, and what the seasons themselves have added. Shown
 * once there's something to show.
 */
const SeasonRecord = () => {
  const { state } = useGame();
  const { count } = state.seasons;
  const { wondersBuilt } = state.devotion;
  const golden = Object.values(state.golden.levels).reduce((n, l) => n + l, 0);
  const { postcards } = state.journey;
  const cards = postcards.length;
  const keepsakes = state.trader.keepsakes.length;
  if (
    count === 0 &&
    wondersBuilt.length === 0 &&
    golden === 0 &&
    cards === 0 &&
    keepsakes === 0
  )
    return null;
  const income = Number(((1 + SEASON.gardenIncome) ** count).toFixed(2));
  return (
    <section className="card season-record" data-testid="season-record">
      <div className="card-title-row">
        <h2 className="card-title">🌱 Kept forever</h2>
        <span className="muted">Season {count + 1}</span>
      </div>
      <p className="hint">
        Finish a season with a deity to earn their season reward, and again to
        make it grow. It works from then on, whichever deity you follow, and
        they visit the garden now and then. Every wonder you build stays in the
        garden too.
      </p>
      {count > 0 && (
        <p data-testid="season-income">
          <strong>
            {count} {count === 1 ? 'season' : 'seasons'} finished:
          </strong>{' '}
          garden income ×{income}
        </p>
      )}
      {golden > 0 && (
        <p data-testid="season-golden">
          <strong>Golden butterflies:</strong> {golden} golden{' '}
          {golden === 1 ? 'level' : 'levels'}, and any gold dust you have
        </p>
      )}
      {cards > 0 && (
        <p data-testid="season-postcards">
          <strong>Postcards:</strong> {cards} of{' '}
          {STOP_IDS.length + RARE_POSTCARD_IDS.length}, garden income +
          {Math.round(postcardIncome(postcards) * 100)}%
        </p>
      )}
      {keepsakes > 0 && (
        <p data-testid="season-keepsakes">
          <strong>Keepsakes:</strong> {keepsakes} of {KEEPSAKE_IDS.length}
          {isResident(state.trader.keepsakes) &&
            ', and the trader has moved in'}
        </p>
      )}
      <ul className="season-gifts">
        {DEITY_IDS.map((id) => {
          const { name, wonder } = DEITIES[id];
          const built = wondersBuilt.includes(id);
          const times = seasonsWith(state, id);
          const earned = times > 0;
          return (
            <li
              key={id}
              className={earned ? 'is-yours' : undefined}
              data-testid={`season-gift-${id}`}
            >
              <div className="gift-head">
                <span
                  className={built ? 'gift-wonder' : 'gift-wonder is-unbuilt'}
                >
                  <WonderSprite deity={id} pixel={2} progress={1} />
                </span>
                <div>
                  <strong>{name}</strong>
                  <div className={earned ? 'gift-got' : 'muted'}>
                    {earned
                      ? `✓ Yours forever · Level ${times}`
                      : 'Not earned yet'}
                  </div>
                </div>
              </div>
              <p>
                <strong>Season reward:</strong>{' '}
                {seasonReward(id, Math.max(1, times)).description}
              </p>
              {earned && (
                <p className="muted" data-testid={`season-next-${id}`}>
                  <strong>Level {times + 1}:</strong>{' '}
                  {seasonReward(id, times + 1).description}
                </p>
              )}
              <small className="hint">
                {wonder}: {built ? 'built' : 'not built yet'}
              </small>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default SeasonRecord;
