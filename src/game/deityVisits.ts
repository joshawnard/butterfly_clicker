// Deities whose lasting blessing you've kept drop by the garden now and then,
// whoever you follow this season. They only keep you company: the blessing
// itself always works. Everything follows from the time played, so nothing
// is saved.

import { DeityId } from './deities';

export const DEITY_VISIT = {
  /** A visit begins this often, one past deity at a time. */
  everySec: 240,
  staySec: 80,
};

export interface DeityVisit {
  deity: DeityId;
  /** Which visit this is. */
  turn: number;
  /** Seconds since they arrived. */
  since: number;
}

/** Who's visiting now, if anyone. The one you follow is there already. */
export const deityVisit = (
  blessings: DeityId[],
  following: DeityId | null,
  timePlayed: number
): DeityVisit | null => {
  const past = [...new Set(blessings)].filter((id) => id !== following);
  const turn = Math.floor(timePlayed / DEITY_VISIT.everySec);
  const since = timePlayed - turn * DEITY_VISIT.everySec;
  if (past.length === 0 || since >= DEITY_VISIT.staySec) return null;
  return { deity: past[turn % past.length], turn, since };
};
