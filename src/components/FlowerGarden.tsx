import React from 'react';

import { useGame } from '../useGame';
import { BUFFS, EVENTS, PLOTS, PLOT_IDS, PlotId } from '../game/config';
import { formatDuration } from '../game/format';
import { phaseAt } from '../game/daynight';
import { gardenGnomes, rowRise } from '../game/decor';
import type { PlantSpriteDef } from '../game/plantSprites';
import {
  MAX_SCENE,
  MAX_SPRITES,
  allocateSprites,
  sceneCount,
} from '../game/scene';
import {
  GROUND_SPRITES,
  LEAF_FALLING,
  PETAL,
  SNOWFLAKE,
} from '../game/scenerySprites';
import { Season, seasonOf } from '../game/season';
import {
  eventLabel,
  canAfford,
  gardenRoom,
  nextExpansion,
  totalKaleidoscopes,
  speciesIncome,
  wonderProgress,
} from '../game/selectors';
import { isResident } from '../game/rareGoods';
import { wingHabit } from '../game/wings';
import Icon, { IconText } from './Icon';
import ButterflySprite from './ButterflySprite';
import ChrysalisTree from './ChrysalisTree';
import CostLabel from './CostLabel';
import DayBadge from './DayBadge';
import DaySky from './DaySky';
import DeityVisitor from './DeityVisitor';
import Falling from './Falling';
import Fireflies from './Fireflies';
import GardenDeity from './GardenDeity';
import GardenGround from './GardenGround';
import GardenSwarm from './GardenSwarm';
import GoldenChrysalis from './GoldenChrysalis';
import GoldenReveal from './GoldenReveal';
import Visitors from './Visitors';
import GardenWonders from './GardenWonders';

/** Deterministic spread so butterflies don't jump around on re-render.
 *  Resting ones settle low, among the flowers, and stay put. */
const spot = (i: number, night: boolean): React.CSSProperties => ({
  left: `${(i * 37 + 7) % 92}%`,
  ...(wingHabit(i, night).resting
    ? { top: `${72 + ((i * 53) % 24)}%`, animation: 'none' }
    : {
        top: `${(i * 53 + 11) % 66}%`,
        animationDelay: `${-((i * 1.7) % 12)}s`,
        animationDuration: `${11 + (i % 5) * 1.5}s`,
      }),
});

/** What drifts through the sky in each season; summer is clear. */
const DRIFT: Partial<
  Record<
    Season,
    { def: PlantSpriteDef; count: number; seconds: number; pixel: number }
  >
> = {
  spring: { def: PETAL, count: 8, seconds: 14, pixel: 1.5 },
  autumn: { def: LEAF_FALLING, count: 6, seconds: 13, pixel: 1 },
  winter: { def: SNOWFLAKE, count: 16, seconds: 15, pixel: 1.5 },
};

/** Room in the garden, and the button that makes more of it. */
const ExpandGarden = () => {
  const { state, dispatch, fmt } = useGame();
  const room = gardenRoom(state);
  const groups = totalKaleidoscopes(state);
  const { label, cost } = nextExpansion(state);
  return (
    <div className="garden-expand" data-testid="garden-expand">
      <span className={groups > room ? 'garden-room over' : 'garden-room'}>
        <Icon char="🌼" /> {fmt(groups)} / {fmt(room)} groups
        {groups > room && <small> · {fmt(groups - room)} earn half</small>}
      </span>
      <button
        className="btn-small"
        data-testid="expand-garden"
        disabled={!canAfford(state, cost)}
        onClick={() => dispatch({ type: 'EXPAND_GARDEN' })}
        title={`Plant the ${label}: room for ${fmt(room * 2)} groups`}
        type="button"
      >
        Expand: {label} <CostLabel cost={cost} />
      </button>
    </div>
  );
};

const FlowerGarden = () => {
  const { state, fmt } = useGame();
  const groups = PLOT_IDS.filter((id) => state.plots[id].kaleidoscopes > 0);
  const counts: [PlotId, number][] = groups.map((id) => [
    id,
    state.plots[id].kaleidoscopes,
  ]);
  const spread = (slots: [PlotId, number][]) =>
    slots.flatMap(([id, n]) => Array.from({ length: n }, () => id));
  const sprites = spread(allocateSprites(counts));
  const total = counts.reduce((n, [, c]) => n + c, 0);
  const swarmSize = sceneCount(total) - MAX_SPRITES;
  const room = gardenRoom(state);
  const { phase } = phaseAt(state.clock);
  const night = phase === 'night';
  // Cards keep their chrysalises on the plots.
  const meadow = state.settings.gardenLook === 'meadow';
  const { deity } = state.devotion;
  const wonder = wonderProgress(state);
  const today = new Date();
  const season = seasonOf(today);
  const drift = DRIFT[season];
  // Only changes when releases change, so the swarm keeps flying smoothly.
  const swarmKey =
    swarmSize > 0 ? spread(allocateSprites(counts, swarmSize)).join(',') : '';

  return (
    <section className="garden" data-testid="flower-garden">
      <div
        className="garden-scene"
        data-expansions={state.gardenExpansions}
        data-season={season}
        style={
          {
            '--fill': Math.max(0, swarmSize) / (MAX_SCENE - MAX_SPRITES),
            '--horizon': `${1.6 + rowRise(state.gardenExpansions)}rem`,
            '--grown': Math.min(state.gardenExpansions, GROUND_SPRITES.length),
          } as React.CSSProperties
        }
      >
        <DaySky />
        <GardenWonders
          built={state.devotion.wondersBuilt}
          deity={deity}
          progress={wonder}
        />
        {drift && (
          <Falling
            className="season-drift"
            count={drift.count}
            def={drift.def}
            pixel={drift.pixel}
            seconds={drift.seconds}
          />
        )}
        <div className="garden-head">
          <h2 className="sr-only">Flower Garden</h2>
          <div className="garden-events">
            <DayBadge />
            {total > room && (
              <span
                className="badge badge-crowded"
                data-testid="garden-crowded"
                title="Groups past the garden's room earn half. Expand the garden below."
              >
                Crowded: {fmt(total - room)} groups earn half
              </span>
            )}
            {state.buffs.map((b) => (
              <span key={b.id} className="badge badge-buff">
                {BUFFS[b.id].label}
                <span className="badge-detail">
                  : {BUFFS[b.id].description}
                </span>{' '}
                · {formatDuration(b.remaining)}
              </span>
            ))}
            {state.events.active.map((e) => (
              <span
                key={e.id}
                className="badge"
                title={EVENTS[e.id].blessingHint}
              >
                <IconText text={eventLabel(e)} /> ·{' '}
                {formatDuration(e.remaining)}
              </span>
            ))}
          </div>
        </div>
        <DeityVisitor />
        <GardenDeity />
        <div className="garden-sky">
          {swarmKey && <GardenSwarm ids={swarmKey} night={night} />}
          <div aria-hidden>
            {sprites.map((id, i) => (
              <span key={i} className="sprite" style={spot(i, night)}>
                <ButterflySprite
                  id={id}
                  animate
                  night={night}
                  pixel={1.5}
                  seed={i}
                />
              </span>
            ))}
          </div>
        </div>
        <GardenGround
          day={Math.floor(today.getTime() / 86_400_000)}
          expansions={state.gardenExpansions}
          gnomes={gardenGnomes(state).join(',')}
          night={night}
          seed={state.gardenSeed}
          stall={isResident(state.trader.keepsakes)}
          upgrades={state.upgrades}
        />
        {/* Nearest of all, so no flowers grow across it. */}
        {meadow ? <ChrysalisTree /> : <GoldenChrysalis />}
        <GoldenReveal />
        {phase !== 'day' && <Fireflies />}
        <Visitors />
      </div>

      <ExpandGarden />
      {groups.length === 0 ? (
        <p className="hint garden-empty">
          Raise butterflies in a plot, then release them here to earn Nectar.
        </p>
      ) : (
        <ul className="garden-species">
          {groups.map((id) => (
            <li
              key={id}
              data-testid={`garden-species-${id}`}
              title={`${PLOTS[id].butterfly}: ${fmt(speciesIncome(state, id))} Nectar/s`}
            >
              <ButterflySprite id={id} pixel={1} />
              <span className="sr-only">{PLOTS[id].butterfly}</span>
              <span className="species-count">
                ×{state.plots[id].kaleidoscopes}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default FlowerGarden;
