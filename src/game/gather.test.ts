import { CLICK, GATHER_UPGRADE_IDS, UPGRADES } from './config';
import { gameReducer } from './reducer';
import {
  availableUpgrades,
  gatherPower,
  jobProduction,
  jobRawDrop,
  rawFindAmount,
  rawFindChance,
} from './selectors';
import { GameState, makeState } from './state';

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

  test('the late levels keep clicks in step with a big village', () => {
    const s = makeState({
      upgrades: [
        'gnomeVillage',
        'yokeAndPails',
        'yokeAndPails2',
        'yokeAndPails3',
        'yokeAndPails4',
        'yokeAndPails5',
      ],
      population: 60,
      jobs: { waterCarrier: 60 },
      buildings: { springWell: 100 },
    });
    // Wells count too: 1 + 2 + 3 + 5 seconds of everything coming in.
    const perSec = jobProduction(s, 'waterCarrier') + 100;
    expect(gatherPower(s, 'water')).toBeCloseTo(632 + 11 * perSec);
  });

  test('lucky finds grow with what the gnomes find', () => {
    expect(rawFindAmount(makeState(), 'clay')).toBe(1);
    const s = makeState({
      upgrades: ['gnomeVillage', 'riverbankDigging'],
      population: 60,
      jobs: { waterCarrier: 60 },
    });
    const amount = rawFindAmount(s, 'clay');
    expect(amount).toBe(
      Math.floor(CLICK.rawFindSec * jobRawDrop(s, 'waterCarrier'))
    );
    expect(amount).toBeGreaterThan(10);
    // Click until one turns up.
    let t: GameState = s;
    for (let i = 0; i < 500 && !t.lastFind; i++) {
      t = gameReducer(t, { type: 'MINE', resource: 'water' });
    }
    expect(t.lastFind).toMatchObject({ resource: 'clay', amount });
    expect(t.resources.clay).toBe(amount);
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
    expect(GATHER_UPGRADE_IDS).toHaveLength(15);
  });
});
