import INITIAL_INVENTORY from "../../items/initialInventory";
import { GameContextInterface } from "../../GameContext";
import INITIAL_UNLOCKS from "../../items/initialUnlocks";

const gameContextFixture: GameContextInterface = {
  CRYSTALIS: 0,
  CURRENCY_NAME: 'Crystalis',
  FERTILIZER: 0,
  handleSetCrystalis: () => undefined,
  handleSetFertilizer: () => undefined,
  INVENTORY: INITIAL_INVENTORY,
  setCrystalis: () => undefined,
  setInventory: () => undefined,
  setUnlocks: () => undefined,
  TICKETS_PER_CLICK: 1,
  unlocks: INITIAL_UNLOCKS,
};

export default gameContextFixture;