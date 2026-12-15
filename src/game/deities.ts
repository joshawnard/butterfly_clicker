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

/**
 * What each deity does with an offering, picked by devotion level. `{gift}`
 * is the offering, e.g. "400 Mushrooms".
 */
export const OFFERING_LINES: Record<DeityId, string[]> = {
  sun: [
    'Aurelia accepts {gift} and turns slightly more golden.',
    'Aurelia hums a sunny tune. It is mostly the word "warm".',
    'Aurelia polishes her wings with {gift}. Blinding.',
    'Aurelia declares today a second noon. Nobody objects.',
    'Aurelia accepts {gift} and does a slow, smug twirl.',
  ],
  water: [
    'Rillwen accepts {gift} and stands on one leg about it.',
    'Rillwen pours {gift} into the pond, then a little on a gnome.',
    'Rillwen gives a long, approving stare. Then another.',
    'Rillwen splashes happily. Several gnomes are now damp.',
    'Rillwen accepts {gift} and catches an imaginary fish in celebration.',
  ],
  earth: [
    'Old Mother Loam accepts {gift} and tucks it in for the night.',
    'Old Mother Loam wriggles with delight. The soil wriggles back.',
    'Old Mother Loam says {gift} smells "just like home".',
    'Old Mother Loam hums a lullaby for the beetles.',
    'Old Mother Loam accepts {gift} and composts a compliment.',
  ],
  fungi: [
    'Sporrick accepts {gift} and puts one on his head.',
    'Sporrick declares {gift} "acceptably damp".',
    'Sporrick knights a passing slug in your honour.',
    'Sporrick releases a celebratory cloud of spores. Everyone sneezes.',
    'Sporrick accepts {gift} and adds them to his crown collection.',
  ],
};
