import React, { useEffect, useState } from 'react';

import { useGame } from '../useGame';
import { GOLDEN } from '../game/config';
import { formatDuration } from '../game/format';
import { goldenStarted, isGoldenRipe } from '../game/golden';
import { goldenChrysalis, ripenessOf } from '../game/goldenArt';
import { pictureUrl } from '../game/pixelArt';

/** How long a tap on an unripe one says when it will be ready. */
const NOTE_MS = 2_500;

interface Props {
  /** Where its silk is fixed, in pixels from the corner of whatever it's in. */
  x?: number;
  y?: number;
  /** Screen pixels per sprite pixel. */
  pixel?: number;
}

/**
 * The one golden chrysalis, larger than the rest. It glows more as it ripens;
 * click it once it's ripe. Until then a click says how long is left.
 */
const GoldenChrysalis = ({ x, y, pixel = 4 }: Props) => {
  const { state, dispatch } = useGame();
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    if (!asked) return;
    const timer = setTimeout(() => setAsked(false), NOTE_MS);
    return () => clearTimeout(timer);
  }, [asked]);
  // The one just opened is still being admired.
  if (!goldenStarted(state) || state.golden.reveal) return null;

  const { ripeness } = state.golden;
  const ripe = isGoldenRipe(state);
  const share = ripeness / GOLDEN.ripeSec;
  const picture = goldenChrysalis(ripenessOf(share));
  const label = ripe
    ? 'Golden chrysalis: ripe! Click to open it'
    : `Golden chrysalis: ripe in ${formatDuration(GOLDEN.ripeSec - ripeness)}`;
  return (
    <button
      aria-label={label}
      className={`golden-chrysalis${ripe ? ' is-ripe' : ''}`}
      data-testid="golden-chrysalis"
      onClick={() =>
        ripe ? dispatch({ type: 'OPEN_GOLDEN' }) : setAsked(true)
      }
      style={
        {
          left: x,
          top: y,
          '--ripe': ripe ? 1 : share * 0.5,
        } as React.CSSProperties
      }
      title={label}
      type="button"
    >
      <span className="golden-hang">
        <img
          alt=""
          draggable={false}
          height={picture.height * pixel}
          src={pictureUrl(picture)}
          width={picture.width * pixel}
        />
      </span>
      {asked && !ripe && (
        <span className="golden-note" role="status">
          Ripe in {formatDuration(GOLDEN.ripeSec - ripeness)}
        </span>
      )}
    </button>
  );
};

export default GoldenChrysalis;
