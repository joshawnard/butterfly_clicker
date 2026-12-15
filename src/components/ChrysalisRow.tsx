import React, { useState } from 'react';

import { useGame } from '../useGame';
import { CHRYSALIS, PLOTS, PlotId } from '../game/config';
import { chrysalisSprites, chrysalisesShown } from '../game/chrysalisSprites';
import { gardenIncome } from '../game/selectors';
import CaterpillarSprite from './CaterpillarSprite';

let popSeq = 0;

/**
 * A plot's chrysalises hanging under the plants. When one is ready to open
 * it's a button: clicking it opens a share of them early, for a little Nectar.
 */
const ChrysalisRow = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const [pops, setPops] = useState<{ key: number; text: string }[]>([]);
  const { chrysalises, readyIn } = state.plots[plot];
  const shown = chrysalisesShown(chrysalises);
  if (shown === 0) return null;
  const [hanging, ready] = chrysalisSprites(plot);
  const isReady = readyIn <= 0;

  const open = () => {
    const opened = Math.max(1, chrysalises * CHRYSALIS.clickShare);
    const bonus = CHRYSALIS.clickBonusSec * gardenIncome(state);
    dispatch({ type: 'OPEN_CHRYSALIS', plot });
    setPops((p) => [
      ...p.slice(-2),
      {
        key: ++popSeq,
        text: `+${fmt(opened)} 🦋${bonus >= 1 ? ` +${fmt(bonus)} 🍯` : ''}`,
      },
    ]);
  };

  return (
    <div className="chrysalis-row" data-testid={`chrysalises-${plot}`}>
      {isReady && (
        <button
          aria-label={`Open a ready ${PLOTS[plot].butterfly} chrysalis`}
          className="chrysalis-ready"
          data-testid={`chrysalis-ready-${plot}`}
          onClick={open}
          title="Ready to open! Click to let a few out early."
          type="button"
        >
          <CaterpillarSprite def={ready} pixel={2.25} />
        </button>
      )}
      {Array.from({ length: isReady ? shown - 1 : shown }, (_, i) => (
        <CaterpillarSprite key={i} def={hanging} pixel={2.25} />
      ))}
      {pops.map(({ key, text }) => (
        <span
          key={key}
          className="pop chrysalis-pop"
          aria-hidden
          onAnimationEnd={() =>
            setPops((p) => p.filter((pop) => pop.key !== key))
          }
        >
          {text}
        </span>
      ))}
    </div>
  );
};

export default ChrysalisRow;
