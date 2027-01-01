import {
  formatClimbing,
  formatFineRate,
  formatDuration,
  formatShortDuration,
  formatLong,
  formatNumber,
  formatRate,
} from './format';
import { Rng, nextRandom } from './rng';

describe('formatNumber', () => {
  test.each([
    [0, '0'],
    [9.9, '9'],
    [6318, '6,318'],
    [12_345, '12.3K'],
    [999_999, '999K'],
    [4_567_000, '4.56M'],
    [-12_345, '-12.3K'],
    [2.5e21, '2.50Sx'],
    [1e24, '1.00Sp'],
    [4.2e33, '4.20Dc'],
    [1.234e36, '1.23e36'],
  ])('%d → %s', (value, expected) => {
    expect(formatNumber(value)).toBe(expected);
  });

  test('precise keeps one more digit, so small gains on big rates show', () => {
    expect(formatNumber(500_000_000_000, 'short')).toBe('500B');
    expect(formatNumber(500_500_000_000, 'short')).toBe('500B');
    expect(formatNumber(500_500_000_000, 'short', true)).toBe('500.5B');
    expect(formatNumber(12_345, 'short', true)).toBe('12.34K');
    expect(formatNumber(1_234_567, 'short', true)).toBe('1.234M');
  });

  test("'full' style never abbreviates", () => {
    expect(formatNumber(4_567_000, 'full')).toBe('4,567,000');
  });
});

test('formatRate keeps one decimal and a sign', () => {
  expect(formatRate(0.25)).toBe('+0.3');
  expect(formatRate(-0.04)).toBe('0');
  expect(formatRate(-1.5)).toBe('-1.5');
  expect(formatRate(0)).toBe('0');
});

test('formatShortDuration keeps to one unit', () => {
  expect([0.2, 42, 1702, 7384, 300_000].map(formatShortDuration)).toEqual([
    '1s',
    '42s',
    '28m',
    '2h',
    '3d',
  ]);
});

test('formatDuration', () => {
  expect(formatDuration(42)).toBe('42s');
  expect(formatDuration(125)).toBe('2m 5s');
  expect(formatDuration(7384)).toBe('2h 3m');
  expect(formatDuration(3 * 86_400 + 7384)).toBe('3d 2h');
});

describe('formatLong', () => {
  test('whole numbers below a million', () => {
    expect(formatLong(999_999.9)).toBe('999,999');
    expect(formatLong(0)).toBe('0');
  });

  test('three decimals and the word, rounded down', () => {
    expect(formatLong(5_023_999_999)).toBe('5.023 billion');
    expect(formatLong(170_284_000)).toBe('170.284 million');
    expect(formatLong(1e15)).toBe('1.000 quadrillion');
  });

  test('the full setting and huge numbers', () => {
    expect(formatLong(5_023_000_000, 'full')).toBe('5,023,000,000');
    expect(formatLong(1e40)).toMatch(/e40$/);
    expect(formatLong(Infinity)).toBe('∞');
  });
});

describe('formatFineRate', () => {
  test.each([
    [0, '0'],
    [2, '2'],
    [345.67, '345.7'],
    [9_999.4, '9,999.4'],
    [27_034_567_890, '27.034B'],
    [1e40, '1.00e40'],
    [Infinity, '∞'],
  ])('%s → %s', (value, text) => expect(formatFineRate(value)).toBe(text));

  test('the full setting shows the whole number', () => {
    expect(formatFineRate(27_034_567, 'full')).toBe('27,034,567');
  });
});

describe('formatClimbing', () => {
  test('decimals follow the speed, so the last digit keeps moving', () => {
    expect(formatClimbing(1_374_129, 34)).toBe('1.37412M');
    expect(formatClimbing(1_374_129, 3400)).toBe('1.374M');
    expect(formatClimbing(12_345.6, 2)).toBe('12.345K');
    expect(formatClimbing(263_456, 0.4)).toBe('263.456K');
    for (const [value, rate] of [
      [10_000, 5],
      [1_370_000, 34],
      [835_000, 25],
      [4.2e9, 7e4],
    ]) {
      // Ten seconds of hatching always shows, and nearly always each one.
      const seen = new Set(
        Array.from({ length: 11 }, (_, s) =>
          formatClimbing(value + s * rate, rate)
        )
      );
      expect(seen.size).toBeGreaterThan(9);
    }
  });

  test('small, still, full-length and huge counts look as usual', () => {
    expect(formatClimbing(9_999, 5)).toBe('9,999');
    expect(formatClimbing(1_374_129, 0)).toBe('1.37M');
    expect(formatClimbing(1_374_129, 1e6)).toBe('1.37M');
    expect(formatClimbing(1_374_129, 34, 'full')).toBe('1,374,129');
    expect(formatClimbing(Infinity, 34)).toBe('∞');
    expect(formatClimbing(1e40, 34)).toMatch(/e40$/);
  });
});

describe('rng', () => {
  test('is deterministic for a seed and stays in [0, 1)', () => {
    const a = new Rng(42);
    const b = new Rng(42);
    const values = Array.from({ length: 1000 }, () => a.next());
    expect(values).toEqual(Array.from({ length: 1000 }, () => b.next()));
    expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
  });

  test('nextRandom returns the next seed', () => {
    const [, seed] = nextRandom(1);
    expect(seed).not.toBe(1);
  });
});
