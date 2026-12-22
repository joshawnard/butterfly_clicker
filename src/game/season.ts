// The Flower Garden's sky follows the real year, by northern seasons.

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export const seasonOf = (date: Date): Season => {
  const month = date.getMonth();
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
};
