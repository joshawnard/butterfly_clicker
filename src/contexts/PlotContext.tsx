import { createContext, Dispatch, SetStateAction } from 'react';
import { PlotsObjectInterface } from '../types/sharedInterfaces';

export interface PlotContextInterface {
  GAME_PLOTS: PlotsObjectInterface;
  setGamePlots: Dispatch<SetStateAction<PlotsObjectInterface>>;
}

const PlotContext = createContext({} as PlotContextInterface);

export default PlotContext;
