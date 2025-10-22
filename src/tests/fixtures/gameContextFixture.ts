import INITIAL_INVENTORY from '../../items/initialInventory';
import { GameContextInterface } from '../../GameContext';
import INITIAL_UNLOCKS from '../../items/initialUnlocks';
import INITIAL_KALEIDOSCOPES from '../../items/initialKaleidoscopes';

const gameContextFixture: GameContextInterface = {
  CURRENCY: 0,
  CURRENCY_NAME: 'Crystalis',
  CURRENCY_PER_CLICK: 1,
  FERTILIZER: 0,
  INVENTORY: INITIAL_INVENTORY,
  handleSetCurrency: () => undefined,
  handleSetFertilizer: () => undefined,
  handleSetWater: () => undefined,
  kaleidoscopes: INITIAL_KALEIDOSCOPES,
  setCurrency: () => undefined,
  setCurrencyPerClick: () => undefined,
  setFertilizer: () => undefined,
  setFertilizerPerClick: () => undefined,
  setInventory: () => undefined,
  setWater: () => undefined,
  setWaterPerClick: () => undefined,
  setKaleidoscopes: () => undefined,
  setUnlocks: () => undefined,
  unlocks: INITIAL_UNLOCKS,
  WATER: 0,
};

export default gameContextFixture;
