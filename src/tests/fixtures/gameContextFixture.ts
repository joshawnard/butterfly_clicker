import INITIAL_INVENTORY from "../../items/initialInventory";
import { GameContextInterface } from "../../GameContext";
import INITIAL_UNLOCKS from "../../items/initialUnlocks";
import INITIAL_KALEIDOSCOPES from "../../items/initialKaleidoscopes";

const gameContextFixture: GameContextInterface = {
  CRYSTALIS: 0,
  CURRENCY_NAME: 'Crystalis',
  FERTILIZER: 0,
  handleSetCrystalis: () => undefined,
  handleSetFertilizer: () => undefined,
  INVENTORY: INITIAL_INVENTORY,
  kaleidoscopes: INITIAL_KALEIDOSCOPES,
  setCrystalis: () => undefined,
  setCrystalisPerClick: () => undefined,
  setInventory: () => undefined,
  setKaleidoscopes: () => undefined,
  setUnlocks: () => undefined,
  TICKETS_PER_CLICK: 1,
  unlocks: INITIAL_UNLOCKS,
};

export default gameContextFixture;