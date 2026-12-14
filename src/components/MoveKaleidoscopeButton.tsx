import React, { useState } from 'react';

import { useGame } from '../useGame';
import { PlotId } from '../game/config';
import {
  gardenMultiplier,
  releaseCost,
  speciesIncomePerGroup,
} from '../game/selectors';
import ButterflySprite from './ButterflySprite';
import ProgressBar from './ProgressBar';

/** Butterflies that fly up out of the button on each release. */
const FLYERS = [-56, -26, 4, 30, 58];

let flightSeq = 0;

const MoveKaleidoscopeButton = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const cost = releaseCost(state, plot);
  const have = Math.floor(state.plots[plot].butterflies);
  const income = speciesIncomePerGroup(state, plot) * gardenMultiplier(state);
  const [flights, setFlights] = useState<number[]>([]);

  const release = () => {
    dispatch({ type: 'RELEASE', plot });
    setFlights((f) => [...f.slice(-2), ++flightSeq]);
  };

  return (
    <div className="release">
      <ProgressBar
        value={have}
        max={cost}
        tone="var(--butterfly)"
        label="Butterflies toward the next release"
      />
      <div className="release-launch">
        <button
          className="btn-primary release-btn"
          data-testid={`move-kaleidoscope-${plot}`}
          disabled={have < cost}
          onClick={release}
          title="Move a group of butterflies to the Flower Garden"
          type="button"
        >
          Release {fmt(cost)} 🦋
        </button>
        {flights.map((key) => (
          <span
            key={key}
            className="release-flight"
            data-testid={`release-flight-${plot}`}
            aria-hidden
          >
            {FLYERS.map((dx, i) => (
              <span
                key={i}
                className="release-flyer"
                style={
                  {
                    '--dx': `${dx}px`,
                    animationDelay: `${i * 0.08}s`,
                  } as React.CSSProperties
                }
                onAnimationEnd={
                  i === FLYERS.length - 1
                    ? () => setFlights((f) => f.filter((k) => k !== key))
                    : undefined
                }
              >
                <ButterflySprite id={plot} animate pixel={1.75} />
              </span>
            ))}
          </span>
        ))}
      </div>
      <small className="hint">Each group earns {fmt(income)} Nectar/s</small>
    </div>
  );
};

export default MoveKaleidoscopeButton;
