import React, { useState } from 'react';

import { useGame } from '../useGame';
import { PlotId } from '../game/config';
import { formatClimbing } from '../game/format';
import {
  butterflyRate,
  gardenMultiplier,
  releaseCost,
  speciesIncomePerGroup,
} from '../game/selectors';
import ButterflySprite from './ButterflySprite';
import TickingNumber from './TickingNumber';

/** Butterflies that fly up out of the button on each release. */
const FLYERS = [-56, -26, 4, 30, 58];

const MoveKaleidoscopeButton = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch, fmt } = useGame();
  const cost = releaseCost(state, plot);
  const rate = butterflyRate(state, plot);
  const have = Math.floor(state.plots[plot].butterflies);
  const income = speciesIncomePerGroup(state, plot) * gardenMultiplier(state);
  // Butterflies go up whenever this plot gains a group, so Release all sends
  // them from every plot it releases. Each flight is keyed by the new total.
  const groups = state.plots[plot].kaleidoscopes;
  const [seen, setSeen] = useState(groups);
  const [flights, setFlights] = useState<number[]>([]);
  if (seen !== groups) {
    setSeen(groups);
    if (groups > seen) setFlights((f) => [...f.slice(-2), groups]);
  }

  return (
    <div className="release">
      <div className="release-launch">
        <button
          className={`btn-primary release-btn release-fill${have >= cost ? ' release-ready' : ''}`}
          data-testid={`move-kaleidoscope-${plot}`}
          disabled={have < cost}
          onClick={() => dispatch({ type: 'RELEASE', plot })}
          style={
            {
              '--fill': `${Math.min(100, (have / Math.max(1, cost)) * 100)}%`,
            } as React.CSSProperties
          }
          title={`${fmt(have)} of ${fmt(cost)} butterflies for the next group. Each group earns ${fmt(income)} Nectar/s in the Flower Garden.`}
          type="button"
        >
          {/* Butterflies on hand tick up; once a group's worth is in, it
              says Release. */}
          <span className="release-label" data-testid={`release-have-${plot}`}>
            {have >= cost ? (
              'Release'
            ) : (
              <TickingNumber
                value={state.plots[plot].butterflies}
                rate={rate}
                format={(n) =>
                  formatClimbing(n, rate, state.settings.numberFormat)
                }
              />
            )}
            <ButterflySprite id={plot} pixel={1} />
          </span>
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
    </div>
  );
};

export default MoveKaleidoscopeButton;
