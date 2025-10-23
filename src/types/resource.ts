export type Currency = number;
export type Fertilizer = number;
export type Water = number;

export enum RESOURCE_TYPE {
  CURRENCY = 'CURRENCY',
  FERTILIZER = 'FERTILIZER',
  WATER = 'WATER',
}

export interface Resources {
  [RESOURCE_TYPE.CURRENCY]: Currency;
  [RESOURCE_TYPE.FERTILIZER]: Fertilizer;
  MAX_CURRENCY?: Currency;
  MAX_FERTILIZER?: Fertilizer;
  MAX_WATER?: Water;
  [RESOURCE_TYPE.WATER]: Water;
}
