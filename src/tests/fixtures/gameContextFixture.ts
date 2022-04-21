import INITIAL_INVENTORY from "../../items/initialInventory";
import { GameContextInterface } from "../../GameContext";

const gameContextFixture: GameContextInterface = {
  CRYSTALIS: 0,
  CURRENCY_NAME: 'Crystalis',
  FERTILIZER: 0,
  handleSetCrystalis: () => undefined,
  handleSetFertilizer: () => undefined,
  INVENTORY: INITIAL_INVENTORY,
  setCrystalis: () => undefined,
  setInventory: () => undefined,
  TICKETS_PER_CLICK: 1,
};

export default gameContextFixture;