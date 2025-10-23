import { storeItem } from './storeItem';

export enum StoreItemType {
  SEED = 'seed',
  UNLOCK = 'unlock',
}
export interface StoreItemInterface {
  callable?: () => void;
  description?: string;
  name: storeItem;
  price: number;
  requires?: boolean;
  type: StoreItemType;
}
