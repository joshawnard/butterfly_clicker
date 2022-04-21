import { PlotsObjectInterface } from "../types/sharedInterfaces";
import { plotName } from "../types/plotName";

const CABBAGE: plotName = 'cabbage';
const FENNEL: plotName = 'fennel';

const INITIAL_GAME_PLOTS: PlotsObjectInterface = {
  [CABBAGE]: {
    name: CABBAGE,
    order: 1,
    price: 30,
    unlocked: false,
  },
  [FENNEL]: {
    name: FENNEL,
    order: 2,
    price: 155,
    unlocked: false,
  },
};

export default INITIAL_GAME_PLOTS;