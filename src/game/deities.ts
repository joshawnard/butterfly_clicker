// The four deities a player can follow once they raise a shrine. Each one
// is a "class": a blessing while you follow it, and a wonder your gnomes
// build over a long time that unlocks one very strong upgrade. Numbers
// (effects, costs) live in config.ts next to the other upgrades; sprites
// live in deitySprites.ts.

export const DEITY_IDS = ['sun', 'water', 'earth', 'fungi'] as const;
export type DeityId = (typeof DEITY_IDS)[number];

export interface DeityDef {
  id: DeityId;
  name: string;
  title: string;
  /** The base resource this deity watches over. */
  domain: 'crystalis' | 'water' | 'fertilizer' | 'mushrooms';
  /** One line of flavour for the deity card. */
  lore: string;
  wonder: string;
  /** The upgrade a finished wonder unlocks. */
  gift: string;
}

export const DEITIES: Record<DeityId, DeityDef> = {
  sun: {
    id: 'sun',
    name: 'Aurelia',
    title: 'the Sun Moth',
    domain: 'crystalis',
    lore: 'Her wings catch the dawn and pour it into every flower.',
    wonder: 'Sunstone Spire',
    gift: 'Crown of Noon',
  },
  water: {
    id: 'water',
    name: 'Rillwen',
    title: 'the Rain Heron',
    domain: 'water',
    lore: 'Wherever she stands still, a spring rises at her feet.',
    wonder: 'Moonwell Aqueduct',
    gift: 'Endless Spring',
  },
  earth: {
    id: 'earth',
    name: 'Old Mother Loam',
    title: 'the Great Earthworm',
    domain: 'fertilizer',
    lore: 'She has turned every handful of soil in the garden, twice.',
    wonder: 'Great Wormery Mound',
    gift: 'Heart of the Loam',
  },
  fungi: {
    id: 'fungi',
    name: 'Sporrick',
    title: 'the Toadstool King',
    domain: 'mushrooms',
    lore: 'He holds court at midnight in a ring of his own relatives.',
    wonder: 'Fairy Ring Cathedral',
    gift: 'Great Fairy Ring',
  },
};
