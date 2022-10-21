import { createContext, Dispatch, SetStateAction } from 'react';
import { InventoryInterface, PlotInterface, PlotsObjectInterface } from './types/sharedInterfaces';

export interface GameContextInterface {
  CRYSTALIS: number;
  CURRENCY_NAME: string;
  FERTILIZER: number;
  handleSetCrystalis: () => void;
  handleSetFertilizer: () => void;
  INVENTORY: InventoryInterface;
  setCrystalis: Dispatch<SetStateAction<number>>;
  setInventory: Dispatch<SetStateAction<InventoryInterface>>;
  TICKETS_PER_CLICK: number;
}

const GameContext = createContext({} as GameContextInterface);

export default GameContext;