import { createContext } from 'react';
import {
  InventoryInterface,
  KaleidoscopesObjectInterface,
  UnlockInterface,
} from './types/sharedInterfaces';
import { GnomeData } from './types/gnomes';
import { Resources, Water } from './types/resource';

export interface GameContextInterface {
  CURRENCY_NAME: string;
  CURRENCY_RATE: number;
  FERTILIZER_PER_CLICK: number;
  GNOME_DATA: GnomeData;
  INVENTORY: InventoryInterface;
  KALEIDOSCOPES: KaleidoscopesObjectInterface;
  RESOURCES: Resources;
  UNLOCKS: UnlockInterface;
  WATER_PER_CLICK: Water;
  // setCurrency: (value: number) => void;
  setCurrencyRate: (value: number) => void;
  // setFertilizer: (value: number) => void;
  setFertilizerPerClick: (value: number) => void;
  setGnomeData: (data: GnomeData) => void;
  setInventory: (inventory: InventoryInterface) => void;
  setKaleidoscopes: (kaleidoscopes: KaleidoscopesObjectInterface) => void;
  setResource: (key: keyof Resources, value: number) => void;
  setUnlocks: (unlock: string) => void;
  // setWater: (value: number) => void;
  setWaterPerClick: (value: number) => void;
}

const GameContext = createContext({} as GameContextInterface);

export default GameContext;
