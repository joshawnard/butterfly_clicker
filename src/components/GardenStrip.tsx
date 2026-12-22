import React from 'react';

import { useGame } from '../useGame';
import { BUFFS, PLOT_IDS, PlotId } from '../game/config';
import { formatDuration, formatSmallRate } from '../game/format';
import { allocateSprites } from '../game/scene';
import {
  eventLabel,
  gardenIncome,
  totalButterflyRate,
} from '../game/selectors';
import Icon, { IconText } from './Icon';
import ButterflySprite from './ButterflySprite';

/** Butterflies drawn in the strip's little sky. */
const STRIP_SPRITES = 12;

/**
 * The Flower Garden, shrunk to one line while you work further down the
 * page: income, hatching, buffs and a few butterflies still flying.
 */
const GardenStrip = () => {
  const { state, fmt, fmtRate } = useGame();
  const counts: [PlotId, number][] = PLOT_IDS.filter(
    (id) => state.plots[id].kaleidoscopes > 0
  ).map((id) => [id, state.plots[id].kaleidoscopes]);
  const groups = counts.reduce((n, [, c]) => n + c, 0);
  const sprites = allocateSprites(counts, STRIP_SPRITES).flatMap(([id, n]) =>
    Array.from({ length: n }, () => id)
  );

  return (
    <div className="garden-strip" data-testid="garden-strip">
      <span className="garden-strip-stats">
        <Icon char="🍯" /> <strong>{fmtRate(gardenIncome(state))}</strong>/s ·{' '}
        <Icon char="🦋" />{' '}
        <strong>
          {formatSmallRate(
            totalButterflyRate(state),
            state.settings.numberFormat
          )}
        </strong>
        /s · {fmt(groups)} {groups === 1 ? 'group' : 'groups'}
      </span>
      <span className="garden-strip-sky" aria-hidden>
        {sprites.map((id, i) => (
          <span
            key={i}
            className="strip-sprite"
            style={{
              left: `${((i * 37 + 5) % 92) + 2}%`,
              animationDelay: `${-((i * 0.9) % 5)}s`,
            }}
          >
            <ButterflySprite id={id} animate pixel={0.9} />
          </span>
        ))}
      </span>
      <span className="garden-strip-badges">
        {state.buffs.map((b) => (
          <span key={b.id} className="badge badge-buff">
            {BUFFS[b.id].label} · {formatDuration(b.remaining)}
          </span>
        ))}
        {state.events.active.map((e) => (
          <span key={e.id} className="badge">
            <IconText text={eventLabel(e)} />
          </span>
        ))}
      </span>
    </div>
  );
};

export default GardenStrip;
