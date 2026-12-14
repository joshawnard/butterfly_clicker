import { createContext, Dispatch, useContext } from 'react';

import { GameAction } from './game/reducer';
import { GameState } from './game/state';

export interface GameContextValue {
  state: GameState;
  dispatch: Dispatch<GameAction>;
  save: () => void;
  /** Formats a number with the player's number-format setting. */
  fmt: (value: number) => string;
  /** Income figures: one more significant digit, so small gains show. */
  fmtRate: (value: number) => string;
  /** The headline total: "5.023 billion". */
  fmtLong: (value: number) => string;
  /**
   * Game seconds per real second while the loop runs, or 0 when it doesn't
   * (tests step time by hand), so counters know whether to tick on.
   */
  liveSpeed: number;
}

export const GameContext = createContext<GameContextValue | null>(null);

export const useGame = (): GameContextValue => {
  const value = useContext(GameContext);
  if (!value) throw new Error('useGame must be used inside <GameProvider>');
  return value;
};
