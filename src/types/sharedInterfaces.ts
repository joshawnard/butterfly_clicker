import { plotName } from "./plotName";

export interface InventoryInterface {
  cabbageSeeds: number;
  fennelSeeds: number;
  milkweedSeeds: number;
}

export interface PlotInterface {
  name: plotName,
  order: number;
  price: number;
  // size: number;
  unlocked: boolean,
}

export interface PlotsObjectInterface {
  [key: string]: PlotInterface;
}

export default {};