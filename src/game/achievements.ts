import {
  ACHIEVEMENTS,
  ACHIEVEMENT_IDS,
  AchievementTest,
  CRAFT_IDS,
  CRAFT_UPGRADE_IDS,
  MASTERWORK_IDS,
  MATERIAL_PAIRS,
  MilestoneAchievementId,
  UPGRADES,
  masterworkUpgradeId,
} from './config';
import { DEITY_IDS } from './deities';
import { pushLog } from './log';
import {
  bandComplete,
  gardenIncome,
  hasUpgrade,
  plotsUnlocked,
  resourceCap,
  totalKaleidoscopes,
  totalPlants,
} from './selectors';
import { GameState } from './state';

export const MILESTONE_CHECKS: Record<
  MilestoneAchievementId,
  (state: GameState) => boolean
> = {
  firstSprout: (s) => totalPlants(s) >= 1,
  metamorphosis: (s) => s.stats.butterfliesHatched >= 1,
  firstRelease: (s) => totalKaleidoscopes(s) >= 1,
  allPlots: (s) => plotsUnlocked(s) === Object.keys(s.plots).length,
  clicker: (s) => s.stats.clicks >= 100,
  clickFiend: (s) => s.stats.clicks >= 1000,
  firstGnome: (s) => s.population >= 1,
  hamlet: (s) => s.population >= 5,
  village: (s) => s.population >= 15,
  prismatic: (s) => s.resources.prisms >= 1,
  swarm: (s) => s.stats.butterfliesHatched >= 1000,
  gardenOfWonders: (s) => totalKaleidoscopes(s) >= 25,
  tycoon: (s) => s.stats.crystalisEarned >= 100_000,
  openForBusiness: (s) => s.market.trades >= 1,
  marketRegular: (s) => s.market.trades >= 100,
  town: (s) => s.population >= 40,
  gnomeCity: (s) => s.population >= 100,
  gnomeKingdom: (s) => s.population >= 150,
  gnomeEmpire: (s) => s.population >= 200,
  gardenInMotion: (s) => totalKaleidoscopes(s) >= 100,
  skyFullOfWings: (s) => totalKaleidoscopes(s) >= 500,
  thousandfold: (s) => totalKaleidoscopes(s) >= 1000,
  greenThumb: (s) => totalPlants(s) >= 250,
  jungle: (s) => totalPlants(s) >= 1000,
  helpingHand: (s) => s.stats.chrysalisesOpened >= 25,
  wingUnfolder: (s) => s.stats.chrysalisesOpened >= 500,
  treeKeeper: (s) => s.stats.chrysalisesOpened >= 5000,
  tirelessFingers: (s) => s.stats.clicks >= 10_000,
  merchantFriend: (s) => s.market.trades >= 500,
  roomToGrow: (s) => s.gardenExpansions >= 4,
  asFarAsYouCanSee: (s) => s.gardenExpansions >= 8,
  fullShelves: (s) =>
    MATERIAL_PAIRS.every(({ raw, refined }) =>
      // A gnome at work can hold a store a hair under full.
      [raw, refined].every((r) => s.resources[r] >= resourceCap(s, r) * 0.999)
    ),
  handmade: (s) => CRAFT_UPGRADE_IDS.some((id) => hasUpgrade(s, id)),
  masterCrafter: (s) => CRAFT_IDS.every((id) => hasUpgrade(s, `craft.${id}`)),
  masterpiece: (s) =>
    MASTERWORK_IDS.some((id) => hasUpgrade(s, masterworkUpgradeId(id, 10))),
  devotedFriend: (s) => s.devotion.level >= 50,
  chosenOne: (s) => s.devotion.level >= 100,
  everyDeity: (s) => s.devotion.followed.length === DEITY_IDS.length,
  pantheon: (s) => s.devotion.wondersBuilt.length === DEITY_IDS.length,
  eventful: (s) => s.stats.eventsSeen >= 100,
  neverADullDay: (s) => s.stats.eventsSeen >= 1000,
  billionASecond: (s) => gardenIncome(s) >= 1e9,
  trillionASecond: (s) => gardenIncome(s) >= 1e12,
  newSeason: (s) => s.seasons.count >= 1,
  fourSeasons: (s) => new Set(s.seasons.blessings).size === DEITY_IDS.length,
};

export const passesTest = (state: GameState, test: AchievementTest) => {
  switch (test.kind) {
    case 'released':
      return state.plots[test.plot].kaleidoscopes >= test.count;
    case 'hatched':
      return state.stats.butterfliesHatched >= test.count;
    case 'earned':
      return state.stats.crystalisEarned >= test.count;
    case 'band':
      return bandComplete(state, test.band);
    case 'sightings':
      return state.stats.sightingsClicked >= test.count;
    case 'foraged':
      return state.stats.mushroomsForaged >= test.count;
    case 'foragers':
      return state.jobs.forager >= test.count;
    case 'mushroomKinds':
      return (
        state.upgrades.filter((id) => UPGRADES[id].mushroom).length >=
        test.count
      );
    case 'fullPantry':
      return state.resources.mushrooms >= resourceCap(state, 'mushrooms');
    case 'devoted':
      return state.devotion.deity !== null;
    case 'wonder':
      return state.devotion.wondersBuilt.includes(test.deity);
  }
};

export const isEarned = (state: GameState, id: string): boolean => {
  const test = ACHIEVEMENTS[id].test;
  return test
    ? passesTest(state, test)
    : MILESTONE_CHECKS[id as MilestoneAchievementId](state);
};

/** Awards any newly met achievements (mutates; call on a state you own). */
export const checkAchievements = (state: GameState) => {
  const have = new Set(state.achievements);
  const earned = ACHIEVEMENT_IDS.filter(
    (id) => !have.has(id) && isEarned(state, id)
  );
  if (earned.length === 0) return;
  state.achievements = [...state.achievements, ...earned];
  for (const id of earned) {
    pushLog(state, 'achievement', `Achievement: ${ACHIEVEMENTS[id].label}`);
  }
};
