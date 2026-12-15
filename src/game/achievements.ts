import {
  ACHIEVEMENTS,
  ACHIEVEMENT_IDS,
  AchievementTest,
  MilestoneAchievementId,
  UPGRADES,
} from './config';
import { pushLog } from './log';
import {
  bandComplete,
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
