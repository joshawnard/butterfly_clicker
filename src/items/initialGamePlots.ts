import { PlotsObjectInterface } from '../types/sharedInterfaces';
import { plotName } from '../types/plotName';

const CABBAGE: plotName = 'cabbage';
const COTTONWOOD: plotName = 'cottonwood';
const FENNEL: plotName = 'fennel';
const MILKWEED: plotName = 'milkweed';

// TODO: incorporate some sort of logarithmic growth on price depending on order
const defaultProperties = {
  butterflies: 0,
  caterpillars: 0,
  kaleidoscopes: 0,
  plants: 0,
  unlocked: false,
};

const INITIAL_GAME_PLOTS: PlotsObjectInterface = {
  [CABBAGE]: {
    ...defaultProperties,
    name: CABBAGE,
    order: 1,
    price: 30,
  },
  [FENNEL]: {
    ...defaultProperties,
    name: FENNEL,
    order: 2,
    price: 155,
  },
  [MILKWEED]: {
    ...defaultProperties,
    name: MILKWEED,
    order: 3,
    price: 689,
  },
  [COTTONWOOD]: {
    ...defaultProperties,
    name: COTTONWOOD,
    order: 4,
    price: 2789,
  },
};

export default INITIAL_GAME_PLOTS;
