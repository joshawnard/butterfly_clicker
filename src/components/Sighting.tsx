import React from 'react';

import { useGame } from '../useGame';
import { PLOT_IDS } from '../game/config';
import ButterflySprite from './ButterflySprite';

/** A rare butterfly to click, wherever on the screen it turns up. */
const Sighting = () => {
  const { state, dispatch } = useGame();
  const active = state.sighting.active;
  if (!active) return null;
  // The rarest species you've found shows up as the sighting.
  const sprite =
    [...PLOT_IDS].reverse().find((id) => state.plots[id].unlocked) ?? 'cabbage';
  return (
    <button
      aria-label="Rare sighting"
      className="sighting"
      onClick={() => dispatch({ type: 'CLICK_SIGHTING' })}
      style={{ left: `${active.x * 100}%`, top: `${active.y * 100}%` }}
      title="A rare butterfly! Click it before it flies away."
      type="button"
    >
      <ButterflySprite id={sprite} animate shimmer pixel={2.5} />
    </button>
  );
};

export default Sighting;
