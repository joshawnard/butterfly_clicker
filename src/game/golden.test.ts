import { goldenSpot, treeShape, treeSpots } from './chrysalisTree';
import { GOLDEN, PLOT_IDS } from './config';
import { goldenSpecies, isGoldenRipe, ripenGolden } from './golden';
import { catchUp } from './offline';
import { gameReducer } from './reducer';
import { deserialize, serialize } from './save';
import { hatchRate, speciesIncomePerGroup } from './selectors';
import { DeepPartial, GameState, makeState } from './state';
import { advance } from './tick';

const HOUR = 3600;
const plots = { milkweed: { unlocked: true, plants: 5, kaleidoscopes: 10 } };
const garden = (patch: DeepPartial<GameState> = {}) =>
  makeState({ plots, ...patch });

describe('ripening', () => {
  test('starts with the first release, and keeps real time', () => {
    expect(advance(makeState(), 1).golden.ripeness).toBe(0);
    expect(advance(garden(), 1).golden.ripeness).toBe(1);
  });

  test('time away counts in full, past the limit on other progress', () => {
    const s = catchUp(garden(), 19 * HOUR);
    expect(s.golden.ripeness).toBeCloseTo(19 * HOUR);
    expect(isGoldenRipe(s)).toBe(false);
    expect(s.offlineSummary?.goldenRipe).toBe(false);
    const nearly = garden({ golden: { ripeness: GOLDEN.ripeSec - 100 } });
    const ripe = catchUp(nearly, 200);
    expect(ripe.golden.ripeness).toBe(GOLDEN.ripeSec);
    expect(ripe.offlineSummary?.goldenRipe).toBe(true);
    // It waits: nothing more happens, and you're told only once.
    expect(ripenGolden(ripe, HOUR)).toBe(false);
  });
});

describe('opening it', () => {
  const ripe = garden({ golden: { ripeness: GOLDEN.ripeSec } });

  test('not before it is ripe', () => {
    const s = garden({ golden: { ripeness: GOLDEN.ripeSec - 1 } });
    expect(gameReducer(s, { type: 'OPEN_GOLDEN' }).golden).toEqual(s.golden);
  });

  test('levels up a species you have found, and leaves gold dust', () => {
    const s = gameReducer(ripe, { type: 'OPEN_GOLDEN' });
    expect(s.golden).toEqual({
      ripeness: 0,
      levels: { milkweed: 1 },
      dust: 1,
      opened: 1,
      reveal: 'milkweed',
    });
    expect(speciesIncomePerGroup(s, 'milkweed')).toBeCloseTo(
      speciesIncomePerGroup(ripe, 'milkweed') * 1.1
    );
    expect(hatchRate(s, 'milkweed')).toBeCloseTo(
      hatchRate(ripe, 'milkweed') * 1.1
    );
    expect(hatchRate(s, 'clover')).toBe(hatchRate(ripe, 'clover'));
    expect(gameReducer(s, { type: 'DISMISS_GOLDEN' }).golden.reveal).toBeNull();
  });
});

test('five gold dust levels up a species you choose', () => {
  const poor = garden({ golden: { dust: 4 } });
  expect(
    gameReducer(poor, { type: 'SPEND_DUST', plot: 'milkweed' }).golden
  ).toEqual(poor.golden);
  const s = garden({ golden: { dust: 6, levels: { milkweed: 2 } } });
  // Not one you haven't found.
  expect(gameReducer(s, { type: 'SPEND_DUST', plot: 'lupine' }).golden).toEqual(
    s.golden
  );
  const { golden } = gameReducer(s, { type: 'SPEND_DUST', plot: 'milkweed' });
  expect(golden.levels.milkweed).toBe(3);
  expect(golden.dust).toBe(1);
});

test('a new season keeps it all, and every species can turn up', () => {
  const golden = {
    ripeness: 500,
    levels: { lupine: 4 },
    dust: 3,
    opened: 7,
    reveal: null,
  };
  const s = gameReducer(
    makeState({
      golden,
      plots: Object.fromEntries(PLOT_IDS.map((id) => [id, { unlocked: true }])),
      devotion: { deity: 'sun', complete: true, wondersBuilt: ['sun'] },
    }),
    { type: 'NEW_SEASON' }
  );
  expect(s.seasons.count).toBe(1);
  expect(s.golden).toEqual(golden);
  expect(goldenSpecies(s)).toEqual([...PLOT_IDS]);
});

describe('saves', () => {
  test('keep it, and drop anything odd', () => {
    const golden = {
      ripeness: 99,
      levels: { lupine: 2, rose: 5, clover: -1 },
      dust: 2.5,
      opened: 3,
      reveal: 'rose',
    };
    const s = garden({ golden } as never);
    expect(deserialize(serialize(s)).golden).toEqual({
      ripeness: 99,
      levels: { lupine: 2 },
      dust: 2,
      opened: 3,
      reveal: null,
    });
  });

  test('from before it existed count the time already played', () => {
    const old = JSON.parse(serialize(garden({ stats: { timePlayed: 1e6 } })));
    delete old.golden;
    expect(isGoldenRipe(deserialize(JSON.stringify(old)))).toBe(true);
  });
});

test('nothing else hangs where the golden chrysalis does', () => {
  for (const width of [160, 300, 520, 760])
    for (const open of [1, 5, 11, 20]) {
      const tree = treeShape(open, width, 122);
      const gold = goldenSpot(tree);
      // Screen pixels: 3 or 4 a sprite pixel, on a tree drawn at 2.
      const [half, tall] = width < 280 ? [5.25, 18] : [7, 23];
      expect(gold.y + tall).toBeLessThan(tree.ground);
      expect(gold.x + half).toBeLessThan(Math.min(tree.reach, width));
      for (const { x, y } of treeSpots(tree)) {
        const beside = Math.abs(x - gold.x) >= half + 2.5;
        const above = y + 11 <= gold.y || y >= gold.y + tall;
        expect(beside || above, `${width} wide, ${open} plots`).toBe(true);
      }
    }
});
