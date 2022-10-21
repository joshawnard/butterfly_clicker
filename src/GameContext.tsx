import { createContext, Dispatch, SetStateAction } from 'react';
import { InventoryInterface, PlotInterface, PlotsObjectInterface, UnlockInterface } from './types/sharedInterfaces';

export interface GameContextInterface {
  CRYSTALIS: number;
  CURRENCY_NAME: string;
  FERTILIZER: number;
  handleSetCrystalis: () => void;
  handleSetFertilizer: () => void;
  INVENTORY: InventoryInterface;
  setCrystalis: Dispatch<SetStateAction<number>>;
  setInventory: Dispatch<SetStateAction<InventoryInterface>>;
  setUnlocks: Dispatch<SetStateAction<UnlockInterface>>;
  TICKETS_PER_CLICK: number;
  unlocks: UnlockInterface,
}

const GameContext = createContext({} as GameContextInterface);

export default GameContext;