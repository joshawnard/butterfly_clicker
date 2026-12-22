import React, { useEffect, useRef } from 'react';

import { useGame } from '../useGame';
import { RESOURCES } from '../game/config';
import { formatDuration, formatSmallRate } from '../game/format';
import {
  gardenIncome,
  gardenRoom,
  hasUpgrade,
  nextGoal,
  settlementTitle,
  totalButterflyRate,
  totalKaleidoscopes,
} from '../game/selectors';
import butterflyImg from '../images/blue-butterfly.png';
import Icon from './Icon';
import CostLabel from './CostLabel';
import ProgressBar from './ProgressBar';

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

const TopBar = () => {
  // Things that stick under the top bar need its height, which changes
  // with the text size setting.
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() =>
      document.documentElement.style.setProperty(
        '--topbar-h',
        `${el.getBoundingClientRect().height}px`
      )
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { state, fmt, fmtRate } = useGame();
  return (
    <header ref={bar} className="topbar">
      <div className="brand">
        <img src={butterflyImg} alt="blue butterfly" height={32} />
        <h1>Butterfly Garden Clicker</h1>
      </div>
      <NextGoal />
      <div className="topbar-stats">
        {hasUpgrade(state, 'gnomeVillage') && (
          <span className="chip chip-title">{settlementTitle(state)}</span>
        )}
        <span className="chip" title="Butterfly groups, and the garden's room">
          <Icon char="🌼" />{' '}
          <span className="chip-num">{fmt(totalKaleidoscopes(state))}</span> /{' '}
          {fmt(gardenRoom(state))}
        </span>
        <span className="chip" title="Butterflies hatching">
          <Icon char="🦋" />{' '}
          <span className="chip-num chip-num-rate">
            {formatSmallRate(
              totalButterflyRate(state),
              state.settings.numberFormat
            )}
          </span>
          /s
        </span>
        <span className="chip" title={RESOURCES.crystalis.label}>
          <Icon char={RESOURCES.crystalis.icon} />{' '}
          <span className="chip-num">{fmt(state.resources.crystalis)}</span>
        </span>
        <span className="chip chip-income" title="Garden income">
          <Icon char={RESOURCES.crystalis.icon} />{' '}
          <span className="chip-num chip-num-rate">
            {fmtRate(gardenIncome(state))}
          </span>
          /s
        </span>
      </div>
    </header>
  );
};

export default TopBar;
