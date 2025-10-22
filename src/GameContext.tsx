import { createContext } from 'react';
import {
  InventoryInterface,
  KaleidoscopesObjectInterface,
  UnlockInterface,
} from './types/sharedInterfaces';
import { Water } from './ButterflyClicker';
import { GnomeData } from './types/gnomes';

export interface GameContextInterface {
  CURRENCY: number;
  CURRENCY_NAME: string;
  CURRENCY_PER_CLICK: number;
  FERTILIZER: number;
  FERTILIZER_PER_CLICK: number;
  GNOME_DATA: GnomeData;
  INVENTORY: InventoryInterface;
  KALEIDOSCOPES: KaleidoscopesObjectInterface;
  UNLOCKS: UnlockInterface;
  WATER: Water;
  WATER_PER_CLICK: Water;
  setCurrency: (value: number) => void;
  setCurrencyPerClick: (value: number) => void;
  setFertilizer: (value: number) => void;
  setFertilizerPerClick: (value: number) => void;
  setGnomeData: (data: GnomeData) => void;
  setInventory: (inventory: InventoryInterface) => void;
  setKaleidoscopes: (kaleidoscopes: KaleidoscopesObjectInterface) => void;
  setUnlocks: (unlock: string) => void;
  setWater: (value: number) => void;
  setWaterPerClick: (value: number) => void;
}

const GameContext = createContext({} as GameContextInterface);

export default GameContext;
