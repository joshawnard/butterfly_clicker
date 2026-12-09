import { LOG_LIMIT } from './config';
import { GameState, LogKind } from './state';

/** Appends to the event log (mutates; call on a state you own). */
export const pushLog = (state: GameState, kind: LogKind, text: string) => {
  state.logSeq += 1;
  state.log = [...state.log, { id: state.logSeq, kind, text }].slice(
    -LOG_LIMIT
  );
};

/** Returns a copy of `state` with a log entry added. */
export const withLog = (
  state: GameState,
  kind: LogKind,
  text: string
): GameState => {
  const next = { ...state };
  pushLog(next, kind, text);
  return next;
};
