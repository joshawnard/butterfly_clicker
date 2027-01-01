import { useGame } from '../useGame';
import { GOLDEN, PLOTS, PLOT_IDS } from '../game/config';
import { formatDuration } from '../game/format';
import { goldenSpecies, goldenStarted, isGoldenRipe } from '../game/golden';
import ButterflySprite from './ButterflySprite';

/**
 * Every species' golden level, and the gold dust to raise one you choose.
 * Shown once the first golden chrysalis has formed.
 */
const GoldenButterflies = () => {
  const { state, dispatch } = useGame();
  if (!goldenStarted(state)) return null;
  const { levels, dust, ripeness } = state.golden;
  const found = new Set(goldenSpecies(state));
  const ready = dust >= GOLDEN.dustPerLevel;
  const each = Math.round(GOLDEN.levelBonus * 100);
  return (
    <section className="card golden-card" data-testid="golden-butterflies">
      <div className="card-title-row">
        <h2 className="card-title">Golden butterflies</h2>
        <span className="muted" data-testid="golden-next">
          {isGoldenRipe(state)
            ? 'One is ripe on the oak!'
            : `Next one ripe in ${formatDuration(GOLDEN.ripeSec - ripeness)}`}
        </span>
      </div>
      <p className="hint">
        A golden chrysalis ripens on the oak in about {GOLDEN.ripeSec / 3600}{' '}
        hours, even while you&apos;re away. Each one gives a species a golden
        level: +{each}% income and hatching. At level {GOLDEN.visitLevel} a
        golden one visits its plot, and at level {GOLDEN.edgeLevel} its sign
        turns gold. Levels and gold dust carry into every new season.
      </p>
      <p className="golden-dust" data-testid="gold-dust">
        <strong>
          Gold dust: {ready ? dust : `${dust}/${GOLDEN.dustPerLevel}`}
        </strong>{' '}
        {ready
          ? `Spend ${GOLDEN.dustPerLevel} to level up any butterfly.`
          : `Each golden butterfly leaves a pinch. ${GOLDEN.dustPerLevel} level up any butterfly you choose.`}
      </p>
      <ul className="golden-grid">
        {PLOT_IDS.map((id) => {
          const level = levels[id] ?? 0;
          const name = PLOTS[id].butterfly;
          const known = found.has(id) || level > 0;
          return (
            <li
              key={id}
              className={level > 0 ? 'is-golden' : undefined}
              data-testid={`golden-${id}`}
            >
              <ButterflySprite
                id={id}
                className={known ? undefined : 'silhouette'}
                golden={level > 0}
                pixel={2}
              />
              <div className="golden-who">
                <strong>{known ? name : 'Undiscovered'}</strong>
                <small>
                  {level > 0
                    ? `Level ${level} · +${level * each}%`
                    : known
                      ? 'Not golden yet'
                      : 'Open its plot first'}
                </small>
              </div>
              {ready && found.has(id) && (
                <button
                  aria-label={`Level up ${name} with gold dust`}
                  className="btn-small"
                  onClick={() => dispatch({ type: 'SPEND_DUST', plot: id })}
                  type="button"
                >
                  Level up
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default GoldenButterflies;
