import React from 'react';

import { useGame } from '../useGame';
import { useHeightVar } from '../useHeightVar';
import { formatDuration } from '../game/format';
import { hasUpgrade, nextGoal, settlementTitle } from '../game/selectors';
import { SETTLEMENT_SPRITES } from '../game/isoSprites';
import ButterflySprite from './ButterflySprite';
import CostLabel from './CostLabel';
import ProgressBar from './ProgressBar';
import SpriteImg from './SpriteImg';

/** What you're saving for, how close it is, and how long it'll take. */
const NextGoal = () => {
  const { state } = useGame();
  const { label, cost, progress, eta } = nextGoal(state);
  const when =
    progress >= 1
      ? 'ready!'
      : Number.isFinite(eta)
        ? `${Math.floor(progress * 100)}% · ${formatDuration(eta)}`
        : `${Math.floor(progress * 100)}%`;
  return (
    <div className="topbar-goal" data-testid="next-goal">
      <div className="topbar-goal-text">
        <span>
          Next: <strong>{label}</strong>
        </span>
        <CostLabel cost={cost} />
        <span className="topbar-goal-when">{when}</span>
      </div>
      <ProgressBar value={progress} max={1} label={`Saving for ${label}`} />
    </div>
  );
};

/** What the village has grown into, with its own little picture. */
const Settlement = () => {
  const { state } = useGame();
  if (!hasUpgrade(state, 'gnomeVillage')) return null;
  const title = settlementTitle(state);
  return (
    <div className="topbar-village" title={title}>
      <SpriteImg def={SETTLEMENT_SPRITES[title]} pixel={1.25} />
      <span>{title}</span>
    </div>
  );
};

const TopBar = () => {
  const bar = useHeightVar<HTMLElement>('--topbar-h');
  return (
    <header ref={bar} className="topbar">
      <div className="brand">
        <ButterflySprite id="milkweed" pixel={1.5} />
        <h1>Butterfly Garden Clicker</h1>
      </div>
      <NextGoal />
      <Settlement />
    </header>
  );
};

export default TopBar;
