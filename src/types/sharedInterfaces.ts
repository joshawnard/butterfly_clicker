import { plotName } from "./plotName";

export interface InventoryInterface {
  [key: string]: { seeds: number };
  cabbage: { seeds: number };
  fennel: { seeds: number };
  milkweed: { seeds: number };
}

export interface KaleidoscopesObjectInterface {
  [key: string]: number;
}

export interface PlotInterface {
  butterflies: number;
  caterpillars: number;
  kaleidoscopes: number;
  name: plotName,
  order: number;
  plants: number;
  price: number;
  // size: number;
  unlocked: boolean,
}

export interface PlotsObjectInterface {
  [key: string]: PlotInterface;
}

export type UnlockInterface = {
  [key: string]: boolean;
};

export default {};