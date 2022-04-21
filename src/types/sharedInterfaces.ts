import { plotName } from "./plotName";

export interface InventoryInterface {
  cabbageSeeds: number;
  fennelSeeds: number;
}

export interface PlotInterface {
  name: plotName,
  locked: boolean,
  price: number;
}

export default {};