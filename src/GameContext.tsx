import { createContext } from "react";

export interface GameContextInterface {
  CRYSTALIS: number;
};

const GameContext = createContext({} as GameContextInterface);

export default GameContext;