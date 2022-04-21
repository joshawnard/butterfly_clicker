import { createContext, Dispatch, SetStateAction } from 'react';
import { InventoryInterface } from './types/sharedInterfaces';

export interface GameContextInterface {
  CABBAGE_WHITE_PLOT_UNLOCKED: boolean;
  CRYSTALIS: number;
  CURRENCY_NAME: string;
  FERTILIZER: number;
  handleSetCrystalis: () => void;
  handleSetFertilizer: () => void;
  INVENTORY: InventoryInterface;
  setCrystalis: Dispatch<SetStateAction<number>>;
  setInventory: Dispatch<SetStateAction<InventoryInterface>>;
  TICKETS_PER_CLICK: number;
};

const GameContext = createContext({} as GameContextInterface);

export default GameContext;