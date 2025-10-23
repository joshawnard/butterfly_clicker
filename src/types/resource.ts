export type Currency = number;
export type Fertilizer = number;
export type Water = number;

export enum RESOURCE_TYPE {
  CURRENCY = 'CURRENCY',
  FERTILIZER = 'FERTILIZER',
  MAX_CURRENCY = 'MAX_CURRENCY',
  MAX_FERTILIZER = 'MAX_FERTILIZER',
  MAX_WATER = 'MAX_WATER',
  WATER = 'WATER',
}

export interface Resources {
  [RESOURCE_TYPE.CURRENCY]: Currency;
  [RESOURCE_TYPE.FERTILIZER]: Fertilizer;
  [RESOURCE_TYPE.MAX_CURRENCY]?: Currency;
  [RESOURCE_TYPE.MAX_FERTILIZER]?: Fertilizer;
  [RESOURCE_TYPE.MAX_WATER]?: Water;
  [RESOURCE_TYPE.WATER]: Water;
}

export enum RESOURCE_RATE_TYPE {
  CURRENCY_RATE = 'CURRENCY_RATE',
  FERTILIZER_RATE = 'FERTILIZER_RATE',
  WATER_RATE = 'WATER_RATE',
}

export interface ResourceRates {
  [RESOURCE_RATE_TYPE.CURRENCY_RATE]: number;
  [RESOURCE_RATE_TYPE.FERTILIZER_RATE]: number;
  [RESOURCE_RATE_TYPE.WATER_RATE]: number;
}
