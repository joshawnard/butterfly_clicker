import { createContext, Dispatch, SetStateAction } from 'react';
import {
  InventoryInterface,
  KaleidoscopesObjectInterface,
  PlotInterface,
  PlotsObjectInterface,
  UnlockInterface,
} from './types/sharedInterfaces';
import { Water } from './ButterflyClicker';

export interface GameContextInterface {
  CURRENCY: number;
  CURRENCY_NAME: string;
  FERTILIZER: number;
  handleSetCurrency: () => void;
  handleSetFertilizer: () => void;
  handleSetWater: () => void;
  INVENTORY: InventoryInterface;
  kaleidoscopes: KaleidoscopesObjectInterface;
  setCurrency: Dispatch<SetStateAction<number>>;
  setCurrencyPerClick: Dispatch<SetStateAction<number>>;
  setFertilizer: Dispatch<SetStateAction<number>>;
  setFertilizerPerClick: Dispatch<SetStateAction<number>>;
  setInventory: Dispatch<SetStateAction<InventoryInterface>>;
  setWater: Dispatch<SetStateAction<Water>>;
  setWaterPerClick: Dispatch<SetStateAction<Water>>;
  setKaleidoscopes: Dispatch<SetStateAction<KaleidoscopesObjectInterface>>;
  setUnlocks: Dispatch<SetStateAction<UnlockInterface>>;
  CURRENCY_PER_CLICK: number;
  unlocks: UnlockInterface;
  WATER: Water;
}

const GameContext = createContext({} as GameContextInterface);

export default GameContext;
