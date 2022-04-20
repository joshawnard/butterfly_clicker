import { createContext } from "react";

export interface GameContextInterface {
  CABBAGE_WHITE_PLOT_UNLOCKED: boolean;
  CRYSTALIS: number;
  CURRENCY_NAME: string;
  FERTILIZER: number;
  handleSetCrystalis: () => void;
  handleSetFertilizer: () => void;
  TICKETS_PER_CLICK: number;
};

const GameContext = createContext({} as GameContextInterface);

export default GameContext;