// Real North American mushrooms the gnomes learn to grow. Each kind is an
// upgrade (see MUSHROOM_UPGRADES in config.ts) and a sprite in the Mushroom
// Garden (see mushroomSprites.ts).

export const MUSHROOM_IDS = [
  'oyster',
  'shaggyMane',
  'chanterelle',
  'morel',
  'chickenOfTheWoods',
  'lionsMane',
  'henOfTheWoods',
  'kingBolete',
] as const;
export type MushroomId = (typeof MUSHROOM_IDS)[number];

export interface MushroomDef {
  id: MushroomId;
  name: string;
  scientific: string;
  fact: string;
}

export const MUSHROOMS: Record<MushroomId, MushroomDef> = {
  oyster: {
    id: 'oyster',
    name: 'Oyster',
    scientific: 'Pleurotus ostreatus',
    fact: 'Grows in shelf-like clusters on dead hardwood, and even traps tiny worms for nitrogen.',
  },
  shaggyMane: {
    id: 'shaggyMane',
    name: 'Shaggy Mane',
    scientific: 'Coprinus comatus',
    fact: 'Turns to black ink within hours of picking; its ink was once used for writing.',
  },
  chanterelle: {
    id: 'chanterelle',
    name: 'Chanterelle',
    scientific: 'Cantharellus',
    fact: 'Golden and apricot-scented, it partners with tree roots and cannot be farmed.',
  },
  morel: {
    id: 'morel',
    name: 'Morel',
    scientific: 'Morchella americana',
    fact: 'Honeycombed caps pop up in spring, often after forest fires and near dying elms.',
  },
  chickenOfTheWoods: {
    id: 'chickenOfTheWoods',
    name: 'Chicken of the Woods',
    scientific: 'Laetiporus sulphureus',
    fact: 'Bright orange shelves on oaks that cooks say taste a lot like chicken.',
  },
  lionsMane: {
    id: 'lionsMane',
    name: "Lion's Mane",
    scientific: 'Hericium erinaceus',
    fact: 'A white cascade of icicle-like spines that grows from wounds in hardwood trees.',
  },
  henOfTheWoods: {
    id: 'henOfTheWoods',
    name: 'Hen of the Woods',
    scientific: 'Grifola frondosa',
    fact: 'Ruffled grey-brown clumps at the base of oaks that can weigh over 20 kg.',
  },
  kingBolete: {
    id: 'kingBolete',
    name: 'King Bolete',
    scientific: 'Boletus edulis',
    fact: 'A stout porcini with a sponge under its cap instead of gills.',
  },
};
