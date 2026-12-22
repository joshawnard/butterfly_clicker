// The garden's own day: twelve minutes from sunrise to sunrise. Each part of
// it suits something different, so night isn't simply worse than day.

import { DAY_NIGHT, DAY_PHASES, DayPhase, Effect, EventId } from './config';

/** Seconds in one whole day. */
export const DAY_LENGTH = DAY_PHASES.reduce(
  (sum, id) => sum + DAY_NIGHT[id].seconds,
  0
);

/** The clock time, in seconds, when a part of the day begins. */
export const phaseStart = (phase: DayPhase): number => {
  let start = 0;
  for (const id of DAY_PHASES) {
    if (id === phase) break;
    start += DAY_NIGHT[id].seconds;
  }
  return start;
};

/** A new game opens at sunrise. */
export const SUNRISE = phaseStart('dawn');

/** Any number of seconds as a time of day, from 0 up to DAY_LENGTH. */
export const wrapClock = (clock: number): number =>
  ((clock % DAY_LENGTH) + DAY_LENGTH) % DAY_LENGTH;

/** Which part of the day it is, and how many seconds of it are left. */
export const phaseAt = (clock: number): { phase: DayPhase; left: number } => {
  let left = wrapClock(clock);
  for (const phase of DAY_PHASES) {
    const { seconds } = DAY_NIGHT[phase];
    if (left < seconds) return { phase, left: seconds - left };
    left -= seconds;
  }
  return { phase: DAY_PHASES[0], left: DAY_NIGHT[DAY_PHASES[0]].seconds };
};

/** A whole day's effects evened out, for time spent away. */
const averageEffects: Effect[] = [
  ...new Set(
    DAY_PHASES.flatMap((id) => DAY_NIGHT[id].effects.map((e) => e.target))
  ),
].map((target) => ({
  target,
  op: 'mult',
  value: DAY_PHASES.reduce((sum, id) => {
    const { seconds, effects } = DAY_NIGHT[id];
    const value = effects.find((e) => e.target === target)?.value ?? 0;
    return sum + (value * seconds) / DAY_LENGTH;
  }, 0),
}));

export type Light = DayPhase | 'average';

export const lightEffects = (light: Light): Effect[] =>
  light === 'average' ? averageEffects : DAY_NIGHT[light].effects;

/** How likely an event is now, against usual: 0 while it's asleep. */
export const eventLikelihood = (id: EventId, phase: DayPhase): number =>
  DAY_NIGHT[phase].events?.[id] ?? 1;

export interface SkyLight {
  /** 0 by day, 1 at night, and between the two at dusk and dawn. */
  night: number;
  /** Sunrise or sunset colour: strongest as the sun meets the horizon. */
  glow: number;
  /** Whether the nearer of the two is sunrise. */
  morning: boolean;
}

/** The colour starts this many seconds before the horizon, and lasts as long. */
const GLOW_SECONDS = 45;

const middle = (id: DayPhase) => phaseStart(id) + DAY_NIGHT[id].seconds / 2;

/** Seconds between two times of day, the short way round. */
const apart = (a: number, b: number) => {
  const gap = Math.abs(wrapClock(a) - wrapClock(b));
  return Math.min(gap, DAY_LENGTH - gap);
};

export const skyLight = (clock: number): SkyLight => {
  const { phase, left } = phaseAt(clock);
  const through = 1 - left / DAY_NIGHT[phase].seconds;
  const night = { day: 0, dusk: through, night: 1, dawn: 1 - through }[phase];
  const toSunrise = apart(clock, middle('dawn'));
  const toSunset = apart(clock, middle('dusk'));
  const near = Math.min(toSunrise, toSunset) / GLOW_SECONDS;
  return {
    night,
    glow: near < 1 ? Math.cos((Math.PI / 2) * near) : 0,
    morning: toSunrise < toSunset,
  };
};

/**
 * How far the sun or moon has crossed the sky, from 0 where it rises to 1
 * where it sets, or null while it's down. They trade places halfway through
 * dusk and dawn.
 */
export const crossing = (body: 'sun' | 'moon', clock: number) => {
  const [rise, set] =
    body === 'sun'
      ? [middle('dawn'), middle('dusk') + DAY_LENGTH]
      : [middle('dusk'), middle('dawn')];
  let now = wrapClock(clock);
  if (now < rise) now += DAY_LENGTH;
  return now <= set ? (now - rise) / (set - rise) : null;
};

/**
 * Which way shade falls, from 1 (light low on the left) through 0 (overhead)
 * to -1, and how strong it is: none at the horizon, where the sun and moon
 * trade places, and fainter by moonlight.
 */
export const shade = (clock: number): { lean: number; cast: number } => {
  const sun = crossing('sun', clock);
  const through = sun ?? crossing('moon', clock) ?? 0;
  return {
    lean: Math.cos(Math.PI * through),
    cast:
      Math.min(1, Math.sin(Math.PI * through) * 5) * (sun === null ? 0.7 : 1),
  };
};
