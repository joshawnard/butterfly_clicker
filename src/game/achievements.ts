import { ACHIEVEMENTS, ACHIEVEMENT_IDS, AchievementId } from './config';
import { pushLog } from './log';
import { plotsUnlocked, totalKaleidoscopes, totalPlants } from './selectors';
import { GameState } from './state';

export const ACHIEVEMENT_CHECKS: Record<
  AchievementId,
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
};

/** Awards any newly met achievements (mutates; call on a state you own). */
export const checkAchievements = (state: GameState) => {
  const earned = ACHIEVEMENT_IDS.filter(
    (id) => !state.achievements.includes(id) && ACHIEVEMENT_CHECKS[id](state)
  );
  if (earned.length === 0) return;
  state.achievements = [...state.achievements, ...earned];
  for (const id of earned) {
    pushLog(state, 'achievement', `Achievement: ${ACHIEVEMENTS[id].label}`);
  }
};
