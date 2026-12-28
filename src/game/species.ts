// The butterflies, common to rare. Each plot is named for its host plant:
// the plant a species' caterpillars eat. Order sets the progression.
//
// Status notes are summaries for the in-game Field Guide, current as of
// late 2026; check the U.S. Fish & Wildlife Service for the latest listings.

export const BANDS = [
  { id: 'backyard', label: 'Backyard', rarity: 'Common' },
  { id: 'garden', label: 'Garden', rarity: 'Familiar' },
  { id: 'iconic', label: 'Iconic', rarity: 'Declining' },
  { id: 'specialist', label: 'Specialist', rarity: 'Rare' },
  { id: 'imperiled', label: 'Imperiled', rarity: 'Endangered' },
] as const;
export type BandId = (typeof BANDS)[number]['id'];

export type Habitat =
  'garden' | 'woodland' | 'wetland' | 'prairie' | 'subtropical';

export interface SpeciesDef {
  /** Host plant id; also the plot id. */
  id: string;
  hostPlant: string;
  butterfly: string;
  scientific: string;
  band: BandId;
  habitat: Habitat;
  region: string;
  status: string;
  fact: string;
}

export const SPECIES = [
  {
    // Saves know this plot as cabbage, from when it grew Cabbage Whites.
    id: 'cabbage',
    hostPlant: 'Wild petunia',
    butterfly: 'Common Buckeye',
    scientific: 'Junonia coenia',
    band: 'backyard',
    habitat: 'garden',
    region: 'Southern US all year; spreads north to Canada each summer',
    status: 'Common',
    fact: 'Named for the big eyespots on its wings, which look like the eyes of a larger animal.',
  },
  {
    id: 'clover',
    hostPlant: 'White clover',
    butterfly: 'Clouded Sulphur',
    scientific: 'Colias philodice',
    band: 'backyard',
    habitat: 'garden',
    region: 'Most of North America',
    status: 'Abundant',
    fact: 'Often gathers in large groups at puddles to sip minerals.',
  },
  {
    id: 'thistle',
    hostPlant: 'Thistle',
    butterfly: 'Painted Lady',
    scientific: 'Vanessa cardui',
    band: 'backyard',
    habitat: 'garden',
    region: 'Worldwide; migrates north each spring',
    status: 'Abundant',
    fact: 'The most widespread butterfly on Earth, found on every continent but Antarctica.',
  },
  {
    id: 'nettle',
    hostPlant: 'Stinging nettle',
    butterfly: 'Red Admiral',
    scientific: 'Vanessa atalanta',
    band: 'backyard',
    habitat: 'woodland',
    region: 'Most of North America',
    status: 'Common',
    fact: 'Caterpillars fold nettle leaves into tents and hide inside while they feed.',
  },
  {
    // Saves know this plot as fennel, its host plant before a native took over.
    id: 'fennel',
    hostPlant: 'Golden alexanders',
    butterfly: 'Black Swallowtail',
    scientific: 'Papilio polyxenes',
    band: 'garden',
    habitat: 'garden',
    region: 'East of the Rockies',
    status: 'Common',
    fact: 'Caterpillars also eat dill, parsley and carrot tops, so herb gardens attract them.',
  },
  {
    id: 'blackCherry',
    hostPlant: 'Black cherry',
    butterfly: 'Eastern Tiger Swallowtail',
    scientific: 'Papilio glaucus',
    band: 'garden',
    habitat: 'woodland',
    region: 'Eastern North America',
    status: 'Common',
    fact: 'Some females are almost entirely black, mimicking the toxic Pipevine Swallowtail.',
  },
  {
    id: 'willow',
    hostPlant: 'Willow',
    butterfly: 'Mourning Cloak',
    scientific: 'Nymphalis antiopa',
    band: 'garden',
    habitat: 'woodland',
    region: 'Across North America',
    status: 'Common',
    fact: 'Adults overwinter frozen in tree bark and can live about ten months.',
  },
  {
    id: 'violet',
    hostPlant: 'Common violet',
    butterfly: 'Great Spangled Fritillary',
    scientific: 'Speyeria cybele',
    band: 'garden',
    habitat: 'woodland',
    region: 'Northern and eastern North America',
    status: 'Common',
    fact: 'Newly hatched caterpillars skip eating and sleep through winter before finding violets.',
  },
  {
    id: 'milkweed',
    hostPlant: 'Milkweed',
    butterfly: 'Monarch',
    scientific: 'Danaus plexippus',
    band: 'iconic',
    habitat: 'prairie',
    region: 'Across North America; winters in Mexico and coastal California',
    status: 'Declining; proposed as federally threatened in 2024',
    fact: 'Eastern monarchs fly up to 3,000 miles to the same mountain forests in Mexico each fall.',
  },
  {
    id: 'spicebush',
    hostPlant: 'Spicebush',
    butterfly: 'Spicebush Swallowtail',
    scientific: 'Papilio troilus',
    band: 'iconic',
    habitat: 'woodland',
    region: 'Eastern forests',
    status: 'Locally common',
    fact: 'Caterpillars have big false eyespots that make them look like small snakes.',
  },
  {
    id: 'pipevine',
    hostPlant: "Dutchman's pipe",
    butterfly: 'Pipevine Swallowtail',
    scientific: 'Battus philenor',
    band: 'iconic',
    habitat: 'woodland',
    region: 'Eastern and southern US, parts of California',
    status: 'Locally common',
    fact: 'Toxins from its host plant make it distasteful, so several other butterflies mimic it.',
  },
  {
    id: 'pricklyAsh',
    hostPlant: 'Prickly ash',
    butterfly: 'Giant Swallowtail',
    scientific: 'Papilio cresphontes',
    band: 'iconic',
    habitat: 'woodland',
    region: 'Eastern and southern North America',
    status: 'Uncommon in the north',
    fact: "North America's largest butterfly; its caterpillar looks like a bird dropping.",
  },
  {
    id: 'turtlehead',
    hostPlant: 'White turtlehead',
    butterfly: 'Baltimore Checkerspot',
    scientific: 'Euphydryas phaeton',
    band: 'specialist',
    habitat: 'wetland',
    region: 'Wet meadows of the northeast',
    status: 'Rare and local',
    fact: 'Named for the orange and black colors of Lord Baltimore’s coat of arms.',
  },
  {
    id: 'whiteCedar',
    hostPlant: 'Atlantic white cedar',
    butterfly: "Hessel's Hairstreak",
    scientific: 'Callophrys hesseli',
    band: 'specialist',
    habitat: 'wetland',
    region: 'Cedar swamps of the Atlantic coast',
    status: 'Rare; tied to a shrinking habitat',
    fact: 'Not described by science until 1950, and spends most of its life high in cedar crowns.',
  },
  {
    id: 'coontie',
    hostPlant: 'Coontie',
    butterfly: 'Atala',
    scientific: 'Eumaeus atala',
    band: 'specialist',
    habitat: 'subtropical',
    region: 'South Florida',
    status: 'Rare; recovered after being thought extinct in Florida',
    fact: 'Thought extinct in Florida from 1965 until a colony was found in 1979.',
  },
  {
    id: 'plantain',
    hostPlant: 'Dwarf plantain',
    butterfly: 'Bay Checkerspot',
    scientific: 'Euphydryas editha bayensis',
    band: 'specialist',
    habitat: 'prairie',
    region: 'Serpentine grasslands of the San Francisco Bay Area',
    status: 'Federally threatened',
    fact: 'Nitrogen from car exhaust feeds weeds that crowd out its host plant.',
  },
  {
    id: 'prairieViolet',
    hostPlant: "Bird's-foot violet",
    butterfly: 'Regal Fritillary',
    scientific: 'Speyeria idalia',
    band: 'imperiled',
    habitat: 'prairie',
    region: 'Tallgrass prairie remnants',
    status:
      'Proposed for listing in 2024; the eastern subspecies survives at one site',
    fact: 'Caterpillars eat only violets, so it vanishes when prairie is plowed.',
  },
  {
    id: 'lupine',
    hostPlant: 'Wild lupine',
    butterfly: 'Karner Blue',
    scientific: 'Lycaeides melissa samuelis',
    band: 'imperiled',
    habitat: 'prairie',
    region: 'Oak savannas and pine barrens of the Great Lakes and northeast',
    status: 'Federally endangered',
    fact: 'Named and described by the novelist Vladimir Nabokov, a serious lepidopterist.',
  },
  {
    id: 'torchwood',
    hostPlant: 'Torchwood',
    butterfly: "Schaus' Swallowtail",
    scientific: 'Papilio aristodemus ponceanus',
    band: 'imperiled',
    habitat: 'subtropical',
    region: 'Hardwood hammocks of the Florida Keys',
    status: 'Federally endangered',
    fact: 'Hurricane Andrew left only a few dozen; captive rearing helped it recover.',
  },
  {
    id: 'nickerbean',
    hostPlant: 'Gray nickerbean',
    butterfly: 'Miami Blue',
    scientific: 'Cyclargus thomasi bethunebakeri',
    band: 'imperiled',
    habitat: 'subtropical',
    region: 'Islands of the Florida Keys',
    status: 'Federally endangered; one of the rarest insects in North America',
    fact: 'Ants tend its caterpillars, guarding them in exchange for sugary droplets.',
  },
] as const satisfies readonly SpeciesDef[];

export type SpeciesId = (typeof SPECIES)[number]['id'];
