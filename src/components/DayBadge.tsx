import React, { useState } from 'react';

import { useGame } from '../useGame';
import { DAY_NIGHT, DAY_PHASES } from '../game/config';
import { phaseAt } from '../game/daynight';
import { formatDuration } from '../game/format';

/** What part of the day it is. Click it to see what that changes. */
const DayBadge = () => {
  const { state } = useGame();
  const [open, setOpen] = useState(false);
  const { phase, left } = phaseAt(state.clock);
  const { label, notes } = DAY_NIGHT[phase];
  const next =
    DAY_NIGHT[DAY_PHASES[(DAY_PHASES.indexOf(phase) + 1) % DAY_PHASES.length]];
  return (
    <span
      className="day-badge-wrap"
      onBlur={() => setOpen(false)}
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
    >
      <button
        aria-expanded={open}
        className="badge day-badge"
        data-testid="day-badge"
        onClick={() => setOpen(!open)}
        title={notes.join('\n')}
        type="button"
      >
        {label} · {formatDuration(left)}
      </button>
      {open && (
        <span className="day-notes" role="status">
          {notes.map((note) => (
            <span key={note}>{note}</span>
          ))}
          <small>
            {next.label} in {formatDuration(left)}
          </small>
        </span>
      )}
    </span>
  );
};

export default DayBadge;
