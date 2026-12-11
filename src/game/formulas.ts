// Pure number crunching with no knowledge of GameState.

import { COST_GROWTH, Cost, HAPPINESS, RELEASE_GROWTH } from './config';

export interface Modifier {
  add: number;
  /** Product of (1 + value) for every 'mult' effect. */
  mult: number;
}

export const NO_MODIFIER: Modifier = { add: 0, mult: 1 };

export const applyModifier = (base: number, mod: Modifier): number =>
  Math.max(0, (base + mod.add) * mod.mult);

/** Price of the next one when you already own `owned`: base × 1.15^owned. */
export const scaledCost = (
  base: number,
  owned: number,
  growth = COST_GROWTH
): number => Math.ceil(base * growth ** owned);

export const scaleCost = (
  cost: Cost,
  owned: number,
  multiplier = 1,
  growth = COST_GROWTH
): Cost =>
  Object.fromEntries(
    Object.entries(cost).map(([id, amount]) => [
      id,
      Math.ceil(scaledCost(amount as number, owned, growth) * multiplier),
    ])
  ) as Cost;

/** Butterflies needed for the (k+1)th release: base × 1.12^k. */
export const releaseCost = (base: number, released: number): number =>
  // The epsilon stops float noise (112.00000000000001) rounding up.
  Math.ceil(base * RELEASE_GROWTH ** released - 1e-9);

export const clickPower = (
  flat: number,
  pctOfIncome: number,
  incomePerSec: number
): number => flat + pctOfIncome * incomePerSec;

/**
 * New caterpillar count after `dt` seconds. Growth never pushes past the cap,
 * but an existing surplus (e.g. after a cap-lowering change) is kept.
 */
export const growCaterpillars = (
  current: number,
  plants: number,
  spawnPerPlant: number,
  capPerPlant: number,
  dt: number
): number => {
  const cap = plants * capPerPlant;
  if (current >= cap) return current;
  return Math.min(cap, current + plants * spawnPerPlant * dt);
};

/** Caterpillars that turn into butterflies during `dt` seconds. */
export const hatched = (
  caterpillars: number,
  hatchRate: number,
  dt: number
): number => Math.min(caterpillars, caterpillars * hatchRate * dt);

export const happinessValue = ({
  kaleidoscopes,
  population,
  unemployed,
  bonus,
  hungry = false,
}: {
  kaleidoscopes: number;
  population: number;
  unemployed: number;
  bonus: number;
  hungry?: boolean;
}): number => {
  const garden = Math.min(
    HAPPINESS.maxGardenBonus,
    kaleidoscopes * HAPPINESS.perKaleidoscope
  );
  const idle =
    population > 0
      ? (unemployed / population) * HAPPINESS.unemploymentPenalty
      : 0;
  const hunger = hungry ? HAPPINESS.hungerPenalty : 0;
  return Math.max(
    0,
    Math.min(100, HAPPINESS.base + garden - idle - hunger + bonus)
  );
};

/** 0% → 0.5×, 100% → 1.25×. */
export const happinessMultiplier = (happiness: number): number =>
  HAPPINESS.minMult +
  (HAPPINESS.maxMult - HAPPINESS.minMult) * (happiness / 100);

/**
 * Specialist refining over `dt`: returns raw used and refined made, limited by
 * worker capacity, raw on hand and room under the refined cap.
 */
export const refine = ({
  workers,
  ratePerWorker,
  ratio,
  rawAvailable,
  refinedRoom,
  dt,
}: {
  workers: number;
  ratePerWorker: number;
  ratio: number;
  rawAvailable: number;
  refinedRoom: number;
  dt: number;
}): { used: number; made: number } => {
  const capacity = workers * ratePerWorker * dt;
  const used = Math.max(
    0,
    Math.min(capacity, rawAvailable, refinedRoom * ratio)
  );
  return { used, made: used / ratio };
};
