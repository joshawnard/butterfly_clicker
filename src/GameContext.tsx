import { createContext } from 'react';
import {
  InventoryInterface,
  KaleidoscopesObjectInterface,
  UnlockInterface,
} from './types/sharedInterfaces';
import { GnomeData } from './types/gnomes';
import { ResourceRates, Resources } from './types/resource';

export interface GameContextInterface {
  CURRENCY_NAME: string;
  GNOME_DATA: GnomeData;
  INVENTORY: InventoryInterface;
  KALEIDOSCOPES: KaleidoscopesObjectInterface;
  RESOURCES: Resources;
  RESOURCE_RATES: ResourceRates;
  UNLOCKS: UnlockInterface;
  setGnomeData: (data: GnomeData) => void;
  setInventory: (inventory: InventoryInterface) => void;
  setKaleidoscopes: (kaleidoscopes: KaleidoscopesObjectInterface) => void;
  setResource: (key: keyof Resources, value: number) => void;
  setResourceRate: (key: keyof ResourceRates, value: number) => void;
  setUnlocks: (unlock: string) => void;
}

const GameContext = createContext({} as GameContextInterface);

export default GameContext;
