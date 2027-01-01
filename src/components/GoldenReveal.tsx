import { useEffect, useRef } from 'react';

import { useGame } from '../useGame';
import { GOLDEN, PLOTS } from '../game/config';
import ButterflySprite from './ButterflySprite';

/** What was inside the golden chrysalis, until you've admired it. */
const GoldenReveal = () => {
  const { state, dispatch } = useGame();
  const { reveal: plot, levels, dust } = state.golden;
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (plot) button.current?.focus({ preventScroll: true });
  }, [plot]);
  if (!plot) return null;
  const level = levels[plot] ?? 1;
  const done = () => dispatch({ type: 'DISMISS_GOLDEN' });
  return (
    <div
      aria-label={`A golden ${PLOTS[plot].butterfly}`}
      className="golden-reveal"
      data-testid="golden-reveal"
      onKeyDown={(e) => e.key === 'Escape' && done()}
      role="dialog"
    >
      <span className="golden-prize">
        <ButterflySprite id={plot} animate at="air" golden pixel={4} />
      </span>
      <div>
        <strong className="golden-name">
          A golden {PLOTS[plot].butterfly}!
        </strong>
        <div className="golden-level">
          Level {level - 1} → {level}, yours forever
        </div>
        <div>Income and hatching +{Math.round(GOLDEN.levelBonus * 100)}%</div>
        <div className="golden-foot">
          <button
            className="btn-primary"
            onClick={done}
            ref={button}
            type="button"
          >
            Wonderful!
          </button>
          <span>
            {dust >= GOLDEN.dustPerLevel
              ? 'Gold dust ready to spend in Progress'
              : `Gold dust ${dust}/${GOLDEN.dustPerLevel}`}
          </span>
        </div>
      </div>
    </div>
  );
};

export default GoldenReveal;
