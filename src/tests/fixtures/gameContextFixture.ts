import INITIAL_INVENTORY from '../../items/initialInventory';
import { GameContextInterface } from '../../GameContext';
import INITIAL_UNLOCKS from '../../items/initialUnlocks';
import INITIAL_KALEIDOSCOPES from '../../items/initialKaleidoscopes';
import INITIAL_GNOME_DATA from '../../items/initialGnomeData';

const gameContextFixture: GameContextInterface = {
  CURRENCY: 0,
  CURRENCY_NAME: 'Crystalis',
  CURRENCY_PER_CLICK: 1,
  FERTILIZER: 0,
  FERTILIZER_PER_CLICK: 1,
  GNOME_DATA: INITIAL_GNOME_DATA,
  INVENTORY: INITIAL_INVENTORY,
  KALEIDOSCOPES: INITIAL_KALEIDOSCOPES,
  UNLOCKS: INITIAL_UNLOCKS,
  WATER: 0,
  WATER_PER_CLICK: 1,
  setCurrency: () => undefined,
  setCurrencyPerClick: () => undefined,
  setFertilizer: () => undefined,
  setFertilizerPerClick: () => undefined,
  setInventory: () => undefined,
  setGnomeData: () => undefined,
  setKaleidoscopes: () => undefined,
  setUnlocks: () => undefined,
  setWater: () => undefined,
  setWaterPerClick: () => undefined,
};

export default gameContextFixture;
