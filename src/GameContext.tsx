import React, {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';

import { TIMING } from './game/config';
import { formatLong, formatNumber } from './game/format';
import { gameReducer } from './game/reducer';
import { loadGame, saveGame } from './game/save';
import { DeepPartial, GameState, makeState } from './game/state';
import { GameContext, GameContextValue } from './useGame';

/** Game speed for playtesting: set VITE_GAME_SPEED=10 in .env.development.local. */
const GAME_SPEED = Number(import.meta.env.VITE_GAME_SPEED) || 1;

interface Props {
  children: ReactNode;
  /** Start from a fresh game with these overrides instead of the saved game. */
  initialState?: DeepPartial<GameState>;
  /** Read and write localStorage. Defaults to true unless initialState is set. */
  persist?: boolean;
  /** Run the game loop. Tests turn it off to step time by hand. */
  autoTick?: boolean;
}

export const GameProvider = ({
  children,
  initialState,
  persist = initialState === undefined,
  autoTick = true,
}: Props) => {
  const [state, dispatch] = useReducer(gameReducer, undefined, () =>
    initialState !== undefined ? makeState(initialState) : loadGame()
  );

  // Latest state for timers and unload handlers without re-subscribing.
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const save = useCallback(() => {
    if (persist) saveGame(stateRef.current);
  }, [persist]);

  // One stable loop (B2): it never restarts on clicks, and uses real elapsed
  // time so throttled background tabs catch up (B10).
  useEffect(() => {
    if (!autoTick) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const dt = ((now - last) / 1000) * GAME_SPEED;
      last = now;
      dispatch({ type: 'TICK', dt });
    }, TIMING.tickMs);
    return () => clearInterval(id);
  }, [autoTick]);

  useEffect(() => {
    if (!persist) return;
    const id = setInterval(save, TIMING.autosaveMs);
    const onHide = () => {
      if (document.visibilityState === 'hidden') save();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('beforeunload', save);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('beforeunload', save);
    };
  }, [persist, save]);

  const numberFormat = state.settings.numberFormat;
  const value = useMemo<GameContextValue>(
    () => ({
      state,
      dispatch,
      save,
      fmt: (n: number) => formatNumber(n, numberFormat),
      fmtRate: (n: number) => formatNumber(n, numberFormat, true),
      fmtLong: (n: number) => formatLong(n, numberFormat),
      liveSpeed: autoTick ? GAME_SPEED : 0,
    }),
    [state, save, numberFormat, autoTick]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};
