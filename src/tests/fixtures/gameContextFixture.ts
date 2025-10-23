import INITIAL_INVENTORY from '../../items/initialInventory';
import { GameContextInterface } from '../../GameContext';
import INITIAL_UNLOCKS from '../../items/initialUnlocks';
import INITIAL_KALEIDOSCOPES from '../../items/initialKaleidoscopes';
import INITIAL_GNOME_DATA from '../../items/initialGnomeData';
import {
  INITIAL_FERTILIZER_MULTIPLIER,
  INITIAL_MAX_RESOURCE,
  INITIAL_WATER_MULTIPLIER,
} from '../../constants/resource';
import { RESOURCE_RATE_TYPE, RESOURCE_TYPE } from '../../types/resource';

const gameContextFixture: GameContextInterface = {
  CURRENCY_NAME: 'Crystalis',
  GNOME_DATA: INITIAL_GNOME_DATA,
  INVENTORY: INITIAL_INVENTORY,
  KALEIDOSCOPES: INITIAL_KALEIDOSCOPES,
  RESOURCES: {
    [RESOURCE_TYPE.CURRENCY]: 0,
    [RESOURCE_TYPE.FERTILIZER]: 0,
    [RESOURCE_TYPE.MAX_CURRENCY]: INITIAL_MAX_RESOURCE,
    [RESOURCE_TYPE.MAX_FERTILIZER]: INITIAL_MAX_RESOURCE,
    [RESOURCE_TYPE.MAX_WATER]: INITIAL_MAX_RESOURCE,
    [RESOURCE_TYPE.WATER]: 0,
  },
  RESOURCE_RATES: {
    [RESOURCE_RATE_TYPE.CURRENCY_RATE]: 0,
    [RESOURCE_RATE_TYPE.FERTILIZER_RATE]: 0,
    [RESOURCE_RATE_TYPE.FERTILIZER_MULTIPLIER]: INITIAL_FERTILIZER_MULTIPLIER,
    [RESOURCE_RATE_TYPE.WATER_RATE]: 0,
    [RESOURCE_RATE_TYPE.WATER_MULTIPLIER]: INITIAL_WATER_MULTIPLIER,
  },
  UNLOCKS: INITIAL_UNLOCKS,
  setInventory: () => undefined,
  setGnomeData: () => undefined,
  setKaleidoscopes: () => undefined,
  setResource: () => undefined,
  setResourceRate: () => undefined,
  setUnlocks: () => undefined,
};

export default gameContextFixture;
