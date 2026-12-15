import { CLICK, GATHER_UPGRADE_IDS, UPGRADES } from './config';
import { gameReducer } from './reducer';
import {
  availableUpgrades,
  gatherPower,
  jobProduction,
  rawFindChance,
} from './selectors';
import { makeState } from './state';

describe('gathering tools', () => {
  test('without tools, Compost, Fetch and Forage gather 1 a click', () => {
    const s = makeState();
    expect(gatherPower(s, 'fertilizer')).toBe(1);
    expect(gatherPower(s, 'water')).toBe(1);
    expect(gatherPower(s, 'mushrooms')).toBe(1);
  });

  test('each level adds a flat amount, then seconds of gnome output', () => {
    const base = {
      upgrades: ['gnomeVillage' as const],
      population: 10,
      jobs: { composter: 10 },
    };
    const one = makeState({ ...base, upgrades: ['compostFork'] });
    expect(gatherPower(one, 'fertilizer')).toBe(2);
    const three = makeState({
      ...base,
      upgrades: ['gnomeVillage', 'compostFork', 'compostFork2', 'compostFork3'],
    });
    const perSec = jobProduction(three, 'composter');
    expect(perSec).toBeGreaterThan(0);
    // 1 + 1 + 5 + 25 flat, plus 1 + 2 seconds of composting.
    expect(gatherPower(three, 'fertilizer')).toBeCloseTo(32 + 3 * perSec);
    // Other buttons are unchanged.
    expect(gatherPower(three, 'water')).toBe(1);
  });

  test('a click gathers what its button shows', () => {
    const s = makeState({
      upgrades: ['compostFork'],
      plots: { cabbage: { unlocked: true } },
    });
    const after = gameReducer(s, { type: 'MINE', resource: 'fertilizer' });
    expect(after.resources.fertilizer).toBe(s.resources.fertilizer + 2);
  });

  test('the top level doubles finds on its own button only', () => {
    const s = makeState({ upgrades: ['yokeAndPails3'] });
    expect(rawFindChance(s, 'water')).toBeCloseTo(CLICK.rawChance * 2);
    expect(rawFindChance(s, 'fertilizer')).toBeCloseTo(CLICK.rawChance);
    expect(UPGRADES.foragersBasket3.description).not.toMatch(/Raw goods/);
  });

  test('levels unlock in order, the later ones once raw goods are found', () => {
    const early = makeState({
      plots: { cabbage: { unlocked: true }, clover: { unlocked: true } },
    });
    expect(availableUpgrades(early)).toContain('compostFork');
    expect(availableUpgrades(early)).not.toContain('compostFork2');
    expect(UPGRADES.compostFork2.requires.upgrades).toEqual([
      'compostFork',
      'wormFarming',
    ]);
    expect(UPGRADES.compostFork2.cost.wormCastings).toBe(40);
    expect(UPGRADES.yokeAndPails3.cost.clay).toBe(160);
    expect(GATHER_UPGRADE_IDS).toHaveLength(9);
  });
});
