import React, { useEffect, useState } from 'react';

import { useGame } from '../useGame';
import { LogEntry } from '../game/state';
import { IconText } from './Icon';

const TOAST_MS = 4000;
const SHOWN = 15;

/** Pops up the newest journal entry for a few seconds. */
export const Toast = () => {
  const { state } = useGame();
  const latest: LogEntry | undefined = state.log[state.log.length - 1];
  // Entries already in the log when the game loads don't pop up.
  const [hiddenId, setHiddenId] = useState(() => latest?.id ?? null);

  useEffect(() => {
    if (!latest) return;
    const id = setTimeout(() => setHiddenId(latest.id), TOAST_MS);
    return () => clearTimeout(id);
  }, [latest]);

  if (!latest || latest.id === hiddenId) return null;
  return (
    <div className={`toast toast-${latest.kind}`} role="status">
      <IconText text={latest.text} />
    </div>
  );
};

/** CivClicker-style event log. */
const Journal = () => {
  const { state } = useGame();
  const entries = state.log.slice(-SHOWN).reverse();

  return (
    <section className="card journal" data-testid="journal">
      <h2 className="card-title">Garden Journal</h2>
      {entries.length === 0 ? (
        <small className="hint">Nothing has happened yet.</small>
      ) : (
        <ul>
          {entries.map((entry) => (
            <li key={entry.id} className={`log-${entry.kind}`}>
              <IconText text={entry.text} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default Journal;
