import INITIAL_INVENTORY from '../../items/initialInventory';
import { GameContextInterface } from '../../GameContext';
import INITIAL_UNLOCKS from '../../items/initialUnlocks';
import INITIAL_KALEIDOSCOPES from '../../items/initialKaleidoscopes';
import INITIAL_GNOME_DATA from '../../items/initialGnomeData';
import { INITIAL_MAX_RESOURCE } from '../../constants/resource';

const gameContextFixture: GameContextInterface = {
  CURRENCY_NAME: 'Crystalis',
  CURRENCY_RATE: 1,
  FERTILIZER_PER_CLICK: 1,
  GNOME_DATA: INITIAL_GNOME_DATA,
  INVENTORY: INITIAL_INVENTORY,
  KALEIDOSCOPES: INITIAL_KALEIDOSCOPES,
  RESOURCES: {
    CURRENCY: 0,
    FERTILIZER: 0,
    MAX_CURRENCY: INITIAL_MAX_RESOURCE,
    WATER: 0,
  },
  UNLOCKS: INITIAL_UNLOCKS,
  WATER_PER_CLICK: 1,
  setCurrencyRate: () => undefined,
  setFertilizerPerClick: () => undefined,
  setInventory: () => undefined,
  setGnomeData: () => undefined,
  setKaleidoscopes: () => undefined,
  setResource: () => undefined,
  setUnlocks: () => undefined,
  setWaterPerClick: () => undefined,
};

export default gameContextFixture;
