import { createContext, Dispatch, SetStateAction } from 'react';
import {
  InventoryInterface,
  KaleidoscopesObjectInterface,
  PlotInterface,
  PlotsObjectInterface,
  UnlockInterface
} from './types/sharedInterfaces';

export interface GameContextInterface {
  CRYSTALIS: number;
  CURRENCY_NAME: string;
  FERTILIZER: number;
  handleSetCrystalis: () => void;
  handleSetFertilizer: () => void;
  INVENTORY: InventoryInterface;
  kaleidoscopes: KaleidoscopesObjectInterface;
  setCrystalis: Dispatch<SetStateAction<number>>;
  setCrystalisPerClick: Dispatch<SetStateAction<number>>;
  setInventory: Dispatch<SetStateAction<InventoryInterface>>;
  setKaleidoscopes: Dispatch<SetStateAction<KaleidoscopesObjectInterface>>;
  setUnlocks: Dispatch<SetStateAction<UnlockInterface>>;
  TICKETS_PER_CLICK: number;
  unlocks: UnlockInterface,
}

const GameContext = createContext({} as GameContextInterface);

export default GameContext;