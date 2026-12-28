import React, { useState } from 'react';

import { useGame } from '../useGame';
import { CHRYSALIS, PLOTS, PlotId } from '../game/config';
import { chrysalisSprites, chrysalisesShown } from '../game/chrysalisSprites';
import { gardenIncome, readyChrysalises } from '../game/selectors';
import { IconText } from './Icon';
import CaterpillarSprite from './CaterpillarSprite';

let popSeq = 0;

/**
 * A plot's chrysalises hanging under the plants. When one is ready to open
 * it's a button: clicking it brings bonus butterflies and a little Nectar, and
 * uses nothing up.
 */
const ChrysalisRow = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const [pops, setPops] = useState<{ key: number; text: string }[]>([]);
  const { chrysalises } = state.plots[plot];
  const waiting = readyChrysalises(state.plots[plot]);
  // After a click, hold the row at exactly one fewer until the next is ready.
  const [afterClick, setAfterClick] = useState<number | null>(null);
  const isReady = waiting > 0;
  const shown = chrysalisesShown(chrysalises);
  const hangingCount =
    !isReady && afterClick !== null
      ? Math.min(afterClick, shown)
      : Math.max(0, shown - 1);
  if (hangingCount === 0 && !isReady) return null;
  const [hanging, ready] = chrysalisSprites(plot);

  const open = () => {
    const opened = Math.max(1, chrysalises * CHRYSALIS.clickShare);
    const bonus = CHRYSALIS.clickBonusSec * gardenIncome(state);
    dispatch({ type: 'OPEN_CHRYSALIS', plot });
    setAfterClick(Math.max(0, shown - 1));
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
      {/* The ready one hangs at the right end; opening it takes it off. */}
      {Array.from({ length: hangingCount }, (_, i) => (
        <CaterpillarSprite key={i} def={hanging} pixel={2.25} />
      ))}
      {isReady && (
        <button
          aria-label={`Open a ready ${PLOTS[plot].butterfly} chrysalis`}
          className="chrysalis-ready"
          data-testid={`chrysalis-ready-${plot}`}
          onClick={open}
          title="Ready to open! Click for bonus butterflies and Nectar."
          type="button"
        >
          <CaterpillarSprite def={ready} pixel={2.25} />
          {waiting > 1 && <span className="chrysalis-more">×{waiting}</span>}
        </button>
      )}
      {pops.map(({ key, text }) => (
        <span
          key={key}
          className="pop chrysalis-pop"
          aria-hidden
          onAnimationEnd={() =>
            setPops((p) => p.filter((pop) => pop.key !== key))
          }
        >
          <IconText text={text} />
        </span>
      ))}
    </div>
  );
};

export default ChrysalisRow;
