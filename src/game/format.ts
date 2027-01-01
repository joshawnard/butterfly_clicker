// Thousand, million, … quintillion, sextillion, … decillion (1e33).
const SUFFIXES = [
  '',
  'K',
  'M',
  'B',
  'T',
  'Qa',
  'Qi',
  'Sx',
  'Sp',
  'Oc',
  'No',
  'Dc',
];

/**
 * Rounds down for display. 'short' abbreviates from 10,000 up (12.3K, 4.56M);
 * 'full' always shows the whole number with separators. `precise` keeps one
 * more significant digit (12.34K) so small changes to big rates still show.
 */
export const formatNumber = (
  value: number,
  style: 'short' | 'full' = 'short',
  precise = false
): string => {
  if (!Number.isFinite(value)) return '∞';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);

  if (style === 'full' || abs < 10_000) {
    return sign + Math.floor(abs).toLocaleString('en-US');
  }

  const tier = Math.floor(Math.log10(abs) / 3);
  if (tier >= SUFFIXES.length) {
    const [mantissa, exponent] = abs.toExponential(2).split('e+');
    return `${sign}${mantissa}e${exponent}`;
  }
  const scaled = abs / 1000 ** tier;
  const digits = (scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2) + (precise ? 1 : 0);
  const factor = 10 ** digits;
  const rounded = Math.floor(scaled * factor) / factor;
  return `${sign}${rounded.toFixed(digits)}${SUFFIXES[tier]}`;
};

/**
 * A count that's going up, with enough decimals that its last digit moves
 * about once a second at `rate` (1.37412M at 34/s). Never fewer decimals than
 * usual, and never finer than whole numbers.
 */
export const formatClimbing = (
  value: number,
  rate: number,
  style: 'short' | 'full' = 'short'
): string => {
  const usual = formatNumber(value, style);
  const tier = Math.floor(Math.log10(value) / 3);
  if (style === 'full' || !(value >= 10_000) || !(rate > 0)) return usual;
  if (tier >= SUFFIXES.length) return usual;
  const unit = 1000 ** tier;
  const digits = Math.min(3 * tier, Math.ceil(Math.log10(unit / rate)));
  const factor = 10 ** digits;
  const climbing =
    (Math.floor((value / unit) * factor) / factor).toFixed(
      Math.max(0, digits)
    ) + SUFFIXES[tier];
  return climbing.length > usual.length ? climbing : usual;
};

const WORDS = [
  '',
  'thousand',
  'million',
  'billion',
  'trillion',
  'quadrillion',
  'quintillion',
  'sextillion',
  'septillion',
  'octillion',
  'nonillion',
  'decillion',
];

/**
 * The headline total: whole numbers up to a million, then three decimals
 * and the word ("5.023 billion"), so the last digits keep moving.
 */
export const formatLong = (
  value: number,
  style: 'short' | 'full' = 'short'
): string => {
  if (!Number.isFinite(value)) return '∞';
  const abs = Math.abs(value);
  if (style === 'full' || abs < 1e6) return formatNumber(value, 'full');
  const tier = Math.floor(Math.log10(abs) / 3);
  if (tier >= WORDS.length) return formatNumber(value);
  const scaled = Math.floor((abs / 1000 ** tier) * 1000) / 1000;
  return `${value < 0 ? '-' : ''}${scaled.toFixed(3)} ${WORDS[tier]}`;
};

/** Small rates with decimals (0.42, 3.1), bigger ones as usual. */
export const formatSmallRate = (
  value: number,
  style: 'short' | 'full' = 'short'
): string =>
  Math.abs(value) >= 100
    ? formatNumber(value, style, true)
    : value.toFixed(Math.abs(value) < 10 ? 2 : 1);

/**
 * The headline rate: three decimals once it's abbreviated (27.034B), so small
 * gains show, and one below that.
 */
export const formatFineRate = (
  value: number,
  style: 'short' | 'full' = 'short'
): string => {
  const abs = Math.abs(value);
  if (abs < 10_000) {
    return value.toLocaleString('en-US', { maximumFractionDigits: 1 });
  }
  const tier = Math.floor(Math.log10(abs) / 3);
  if (style === 'full' || !(tier < SUFFIXES.length)) {
    return formatNumber(value, style);
  }
  const scaled = Math.floor((abs / 1000 ** tier) * 1000) / 1000;
  return `${value < 0 ? '-' : ''}${scaled.toFixed(3)}${SUFFIXES[tier]}`;
};

/** Per-second rates keep one decimal so small rates don't show as 0. */
export const formatRate = (value: number): string => {
  if (Math.abs(value) >= 100) return formatNumber(value);
  const rounded = Math.round(value * 10) / 10;
  return (rounded > 0 ? '+' : '') + rounded.toString();
};

export const formatDuration = (seconds: number): string => {
  const s = Math.floor(seconds);
  const d = Math.floor(s / 86_400);
  const h = Math.floor((s % 86_400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rest = s % 60;
  if (d > 0) return `${d.toLocaleString('en-US')}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${rest}s`;
  return `${rest}s`;
};

/** The same in one unit, for tight spots: "40s", "28m", "5h", "3d". */
export const formatShortDuration = (seconds: number): string => {
  if (seconds < 60) return `${Math.max(1, Math.floor(seconds))}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
  if (seconds < 86_400) return `${Math.floor(seconds / 3600)}h`;
  return `${Math.floor(seconds / 86_400).toLocaleString('en-US')}d`;
};
