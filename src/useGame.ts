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
}

export const GameContext = createContext<GameContextValue | null>(null);

export const useGame = (): GameContextValue => {
  const value = useContext(GameContext);
  if (!value) throw new Error('useGame must be used inside <GameProvider>');
  return value;
};
