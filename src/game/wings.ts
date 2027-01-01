// How each butterfly holds its wings. Real ones don't beat in time: many
// sit still, and the rest give a few flaps and then glide.

const chance = (seed: number, salt: number) => {
  const x = Math.sin(seed * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export interface WingHabit {
  /** Sitting still, in this pose; null for one that flies. */
  resting: 'open' | 'closed' | null;
  /** Seconds from one flurry of flaps to the next. */
  cycle: number;
  /** Seconds into its cycle a butterfly starts. */
  offset: number;
}

/** The part of a cycle spent flapping; the rest is a glide, wings open.
 *  Matches the `wings-*` keyframes in App.css. */
export const FLAPPING = 0.2;
const BEATS = 5;

/** One in three rests, and five in six at night; no two of the others keep the same time. */
export const wingHabit = (seed: number, night = false): WingHabit => {
  const cycle = 4.5 + chance(seed, 1) * 5;
  return {
    resting:
      seed % 3 === 1 || (night && seed % 4 !== 0)
        ? chance(seed, 2) < 0.65
          ? 'closed'
          : 'open'
        : null,
    cycle,
    offset: chance(seed, 3) * cycle,
  };
};

/** In the air: short flurries of flaps with brief glides between. */
export const aloftHabit = (seed: number): WingHabit => {
  const cycle = 1.8 + chance(seed, 1) * 1.2;
  return { resting: null, cycle, offset: chance(seed, 3) * cycle };
};

/** Sitting on a plant: still, but for a flick of the wings once a `cycle`. */
export const perchedHabit = (seed: number) => {
  const cycle = 30 + chance(seed, 1) * 40;
  return {
    resting: chance(seed, 2) < 0.65 ? ('closed' as const) : ('open' as const),
    cycle,
    offset: chance(seed, 3) * cycle,
  };
};

/** The pose at `seconds`, for butterflies drawn on a canvas. */
export const wingPose = (
  { resting, cycle, offset }: WingHabit,
  seconds: number
): 'open' | 'closed' | 'raised' => {
  if (resting) return resting;
  const through = ((seconds + offset) % cycle) / cycle;
  if (through >= FLAPPING) return 'open';
  return Math.floor((through / FLAPPING) * BEATS) % 2 === 0 ? 'raised' : 'open';
};
