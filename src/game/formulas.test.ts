import {
  applyModifier,
  clickPower,
  growCaterpillars,
  happinessMultiplier,
  happinessValue,
  hatched,
  refine,
  releaseCost,
  scaleCost,
  scaledCost,
} from './formulas';

describe('scaledCost', () => {
  test.each([
    [100, 0, 100],
    [100, 1, 115],
    [100, 2, 133], // 132.25 rounds up
    [15, 10, 61],
  ])('base %d with %d owned costs %d', (base, owned, expected) => {
    expect(scaledCost(base, owned)).toBe(expected);
  });

  test('scaleCost scales every resource and applies a multiplier', () => {
    expect(scaleCost({ crystalis: 100, water: 10 }, 1)).toEqual({
      crystalis: 115,
      water: 12,
    });
    expect(scaleCost({ crystalis: 100 }, 0, 0.75)).toEqual({ crystalis: 75 });
  });
});

test('releaseCost grows ×1.12 per group released, like building prices', () => {
  expect([0, 1, 2, 10].map((k) => releaseCost(100, k))).toEqual([
    100, 112, 126, 311,
  ]);
});

test('applyModifier adds before multiplying and never goes negative', () => {
  expect(applyModifier(10, { add: 5, mult: 2 })).toBe(30);
  expect(applyModifier(10, { add: 0, mult: 0.85 })).toBeCloseTo(8.5);
  expect(applyModifier(10, { add: -20, mult: 1 })).toBe(0);
});

test('clickPower is flat plus a share of income', () => {
  expect(clickPower(1, 0.05, 0)).toBe(1);
  expect(clickPower(2, 0.05, 100)).toBe(7);
});

describe('growCaterpillars', () => {
  test('grows by plants × rate × dt', () => {
    expect(growCaterpillars(0, 2, 0.5, 10, 1)).toBe(1);
  });

  test('stops at the cap instead of overshooting', () => {
    expect(growCaterpillars(19.8, 2, 0.5, 10, 1)).toBe(20);
  });

  test('keeps an existing surplus above the cap', () => {
    expect(growCaterpillars(25, 2, 0.5, 10, 1)).toBe(25);
  });
});

test('hatched is a share of caterpillars, never more than exist', () => {
  expect(hatched(100, 0.02, 1)).toBeCloseTo(2);
  expect(hatched(5, 2, 1)).toBe(5);
});

describe('happiness', () => {
  test('starts at the base with no garden and no gnomes', () => {
    expect(
      happinessValue({
        kaleidoscopes: 0,
        population: 0,
        unemployed: 0,
        bonus: 0,
      })
    ).toBe(60);
  });

  test('garden beauty adds up to a cap; idle gnomes subtract', () => {
    expect(
      happinessValue({
        kaleidoscopes: 100,
        population: 10,
        unemployed: 5,
        bonus: 0,
      })
    ).toBe(60 + 30 - 10);
  });

  test('is clamped to 0–100', () => {
    expect(
      happinessValue({
        kaleidoscopes: 0,
        population: 1,
        unemployed: 1,
        bonus: 200,
      })
    ).toBe(100);
    expect(
      happinessValue({
        kaleidoscopes: 0,
        population: 1,
        unemployed: 1,
        bonus: -200,
      })
    ).toBe(0);
  });

  test('maps 0% → 0.5× and 100% → 1.25×', () => {
    expect(happinessMultiplier(0)).toBe(0.5);
    expect(happinessMultiplier(100)).toBe(1.25);
    expect(happinessMultiplier(60)).toBeCloseTo(0.95);
  });
});

describe('refine', () => {
  const base = {
    workers: 2,
    ratePerWorker: 0.1,
    ratio: 2,
    rawAvailable: 100,
    refinedRoom: 100,
    dt: 1,
  };

  test('converts raw at the worker rate, 2:1', () => {
    const { used, made } = refine(base);
    expect(used).toBeCloseTo(0.2);
    expect(made).toBeCloseTo(0.1);
  });

  test('never uses more raw than exists', () => {
    expect(refine({ ...base, rawAvailable: 0.05 }).used).toBeCloseTo(0.05);
    expect(refine({ ...base, rawAvailable: 0 })).toEqual({ used: 0, made: 0 });
  });

  test('stops when the refined store is full', () => {
    expect(refine({ ...base, refinedRoom: 0 })).toEqual({ used: 0, made: 0 });
    expect(refine({ ...base, refinedRoom: 0.05 }).made).toBeCloseTo(0.05);
  });

  test('does nothing without workers', () => {
    expect(refine({ ...base, workers: 0 })).toEqual({ used: 0, made: 0 });
  });
});
