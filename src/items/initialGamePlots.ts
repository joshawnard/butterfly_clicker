import { PlotsObjectInterface } from "../types/sharedInterfaces";
import { plotName } from "../types/plotName";

const CABBAGE: plotName = 'cabbage';
const FENNEL: plotName = 'fennel';
const MILKWEED: plotName = 'milkweed';

// TODO: incorporate some sort of logarithmic growth on price depending on order

const INITIAL_GAME_PLOTS: PlotsObjectInterface = {
  [CABBAGE]: {
    name: CABBAGE,
    order: 1,
    plants: 0,
    price: 30,
    unlocked: false,
  },
  [FENNEL]: {
    name: FENNEL,
    order: 2,
    plants: 0,
    price: 155,
    unlocked: false,
  },
  [MILKWEED]: {
    name: MILKWEED,
    order: 3,
    plants: 0,
    price: 689,
    unlocked: false,
  },
};

export default INITIAL_GAME_PLOTS;