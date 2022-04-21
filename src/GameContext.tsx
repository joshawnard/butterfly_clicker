import { createContext, Dispatch, SetStateAction } from "react";

export interface GameContextInterface {
  CABBAGE_WHITE_PLOT_UNLOCKED: boolean;
  CRYSTALIS: number;
  CURRENCY_NAME: string;
  FERTILIZER: number;
  handleSetCrystalis: () => void;
  handleSetFertilizer: () => void;
  setCrystalis: Dispatch<SetStateAction<number>>;
  TICKETS_PER_CLICK: number;
};

const GameContext = createContext({} as GameContextInterface);

export default GameContext;