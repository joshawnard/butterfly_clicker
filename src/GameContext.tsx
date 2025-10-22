import { createContext, Dispatch, SetStateAction } from 'react';
import {
  InventoryInterface,
  KaleidoscopesObjectInterface,
  PlotInterface,
  PlotsObjectInterface,
  UnlockInterface
} from './types/sharedInterfaces';

export interface GameContextInterface {
  CURRENCY: number;
  CURRENCY_NAME: string;
  FERTILIZER: number;
  handleSetCurrency: () => void;
  handleSetFertilizer: () => void;
  INVENTORY: InventoryInterface;
  kaleidoscopes: KaleidoscopesObjectInterface;
  setCurrency: Dispatch<SetStateAction<number>>;
  setCurrencyPerClick: Dispatch<SetStateAction<number>>;
  setFertilizer: Dispatch<SetStateAction<number>>;
  setFertilizerPerClick: Dispatch<SetStateAction<number>>;
  setInventory: Dispatch<SetStateAction<InventoryInterface>>;
  setKaleidoscopes: Dispatch<SetStateAction<KaleidoscopesObjectInterface>>;
  setUnlocks: Dispatch<SetStateAction<UnlockInterface>>;
  CURRENCY_PER_CLICK: number;
  unlocks: UnlockInterface,
}

const GameContext = createContext({} as GameContextInterface);

export default GameContext;