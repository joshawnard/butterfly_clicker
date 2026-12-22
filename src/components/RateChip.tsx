import React from 'react';

import { useGame } from '../useGame';
import { ResourceId } from '../game/config';
import {
  formatDuration,
  formatRate,
  formatShortDuration,
} from '../game/format';
import { resourceRates, storageOutlook } from '../game/selectors';

/** Draining faster than this many seconds to empty is flagged. */
export const SOON_SEC = 60;
/** Too far off to mention: 99 days. */
const FAR_SEC = 99 * 86_400;

/**
 * A store's rate as a coloured chip (▲ rising, ▼ falling) and where it's
 * heading: "full in 3m", "empty in 40s", "full", "no limit".
 */
const RateChip = ({
  id,
  brief = false,
}: {
  id: ResourceId;
  /** Leave out "full" and "no limit" where the card already says so. */
  brief?: boolean;
}) => {
  const { state } = useGame();
  const rate = resourceRates(state)[id];
  const outlook = storageOutlook(state, id);
  const dir = rate > 1e-9 ? 'up' : rate < -1e-9 ? 'down' : '';
  const soon = outlook.kind === 'draining' && outlook.seconds < SOON_SEC;
  let note = '';
  let exact: string | undefined;
  const moving = outlook.kind === 'filling' || outlook.kind === 'draining';
  if (moving && outlook.seconds < FAR_SEC) {
    const end = outlook.kind === 'filling' ? 'full in' : 'empty in';
    // One unit, so it always fits beside the button.
    note = `${end} ${formatShortDuration(outlook.seconds)}`;
    exact = `${end} ${formatDuration(outlook.seconds)}`;
  }
  if (outlook.kind === 'full' && !brief) note = 'full';
  if (outlook.kind === 'unlimited' && !brief) note = 'no limit';
  return (
    <span className="rate-wrap">
      <span
        className={['rate', 'rate-chip', dir].filter(Boolean).join(' ')}
        data-testid={`rate-${id}`}
      >
        <span aria-hidden>
          {dir === 'up' ? '▲ ' : dir === 'down' ? '▼ ' : ''}
        </span>
        {formatRate(rate)}/s
      </span>
      {note && (
        <span
          className={`outlook${soon ? ' soon' : ''}${outlook.kind === 'full' ? ' is-full' : ''}`}
          data-testid={`outlook-${id}`}
          title={exact}
        >
          {note}
        </span>
      )}
    </span>
  );
};

export default RateChip;
