import React from 'react';

import { useGame } from '../useGame';
import { EVENTS, GOLDEN, PLOTS, PlotId } from '../game/config';
import { phaseAt } from '../game/daynight';
import { formatDuration } from '../game/format';
import {
  caterpillarSprites,
  caterpillarsShown,
} from '../game/caterpillarSprites';
import { FAIRY, STARTER_FLOWERS } from '../game/scenerySprites';
import {
  canAfford,
  caterpillarCap,
  isPlotPurchasable,
  plotBlessings,
  plotUnlockCost,
  releaseCost,
} from '../game/selectors';
import ButterflySprite from './ButterflySprite';
import CaterpillarSprite from './CaterpillarSprite';
import CostLabel from './CostLabel';
import Icon from './Icon';
import MoveKaleidoscopeButton from './MoveKaleidoscopeButton';
import PlantBed from './PlantBed';
import PlantSprite from './PlantSprite';
import SpriteImg from './SpriteImg';

/** Which instar each caterpillar on a plot is drawn as: a mix of sizes. */
const INSTAR_PATTERN = [2, 0, 1, 2, 1, 0, 2, 1];

/** Where butterflies gather over a bed, in % across and px down: some flap
 *  about in the air, the rest sit down among the plants. */
const GATHERING: { x: number; y: number; at: 'air' | 'plant' }[] = [
  { x: 46, y: 0, at: 'air' },
  { x: 14, y: 36, at: 'plant' },
  { x: 72, y: 5, at: 'air' },
  { x: 33, y: 33, at: 'plant' },
  { x: 62, y: 38, at: 'plant' },
  { x: 3, y: 10, at: 'air' },
  { x: 88, y: 14, at: 'air' },
];
/** How far down a flyer comes to sleep on the plants. */
const TO_BED = 30;

const [daisy, grass, tulip, , poppy] = STARTER_FLOWERS;
/** Wildflowers in the grass beside each bed. */
const WILD = [daisy, grass, poppy, grass, tulip];

const Wildflowers = ({ plot }: { plot: PlotId }) => {
  const n = PLOTS[plot].order;
  return (
    <span className="wildflowers" aria-hidden>
      <SpriteImg def={WILD[n % 5]} pixel={1.25} />
      <SpriteImg def={WILD[(n + 2) % 5]} pixel={1.5} />
    </span>
  );
};

/** A plot's name on its sign. Long ones are set smaller, to stay on one line. */
const BedName = ({ name }: { name: string }) => (
  <h3 className={name.length > 15 ? 'bed-name-long' : undefined} title={name}>
    {name}
  </h3>
);

/**
 * An overgrown patch. What it takes to clear it hangs over the brambles, so
 * the sign is a name and one button, the same size as a planted bed's.
 */
const LockedBed = ({ plot }: { plot: PlotId }) => {
  const { state, dispatch } = useGame();
  const { hostPlant } = PLOTS[plot];
  const cost = plotUnlockCost(plot);
  const next = isPlotPurchasable(state, plot);
  const why = next ? undefined : 'Unlock the previous species first.';
  return (
    <article
      className={`bed bed-locked${next ? '' : ' bed-later'}`}
      data-testid={`plot-unlock-${plot}`}
    >
      <div className="bed-ground">
        <span className="bed-brambles" aria-hidden>
          <SpriteImg def={grass} pixel={2} />
          <PlantSprite id={plot} pixel={2.5} className="bed-mystery" />
          <SpriteImg def={grass} pixel={2} />
        </span>
        <CostLabel cost={cost} chips />
      </div>
      <div className="bed-sign">
        <div className="bed-name">
          <BedName name={hostPlant} />
          <span className="sr-only">Undiscovered</span>
        </div>
        <button
          aria-label={`Unlock ${hostPlant} plot`}
          className="btn-primary bed-unlock"
          data-testid={`buy-item-${plot}`}
          disabled={!next || !canAfford(state, cost)}
          onClick={() => dispatch({ type: 'UNLOCK_PLOT', plot })}
          title={why}
          type="button"
        >
          {next ? (
            'Unlock'
          ) : (
            <>
              <Icon char="🔒" /> Locked
            </>
          )}
        </button>
        {why && <span className="sr-only">{why}</span>}
      </div>
    </article>
  );
};

interface Props {
  plot: PlotId;
  /** Shown close up at the foot of the meadow. */
  tended: boolean;
  onTend: (plot: PlotId) => void;
}

/**
 * One plot as a bed in the meadow: a sprite for every plant, butterflies
 * gathering overhead, and a sign with its name and Release button. Clicking
 * it brings it up close, to buy and plant.
 */
const MeadowPlot = ({ plot, tended, onTend }: Props) => {
  const { state } = useGame();
  const { unlocked, plants, caterpillars, butterflies } = state.plots[plot];
  if (!unlocked) return <LockedBed plot={plot} />;

  const host = PLOTS[plot].hostPlant;
  const cap = caterpillarCap(state, plot);
  const crawling = caterpillarsShown(caterpillars, cap, plants);
  const full = Math.min(1, butterflies / releaseCost(state, plot));
  // The last one joins when the group is full.
  const gathered =
    full >= 1 ? GATHERING.length : Math.ceil(full * (GATHERING.length - 1));
  const night = phaseAt(state.clock).phase === 'night';
  const blessings = plotBlessings(state, plot);
  const golden = state.golden.levels[plot] ?? 0;
  const classes = [
    'bed',
    tended && 'bed-tended',
    full >= 1 && 'bed-ready',
    blessings.length > 0 && 'bed-blessed',
    golden >= GOLDEN.edgeLevel && 'bed-golden',
  ];

  return (
    <article
      className={classes.filter(Boolean).join(' ')}
      data-testid={`unlocked-plot-section-${plot}`}
    >
      <button
        aria-label={`Tend ${host}`}
        aria-pressed={tended}
        className="bed-pick"
        data-testid={`tend-${plot}`}
        onClick={() => onTend(plot)}
        type="button"
      />
      <Wildflowers plot={plot} />
      {blessings.length > 0 && (
        <>
          <button
            aria-describedby={`fairy-tip-${plot}`}
            aria-label={`Fairy blessing the ${host}`}
            className="plot-fairy"
            data-testid={`fairy-${plot}`}
            type="button"
          >
            <SpriteImg def={FAIRY} pixel={2.25} />
          </button>
          <span className="fairy-tip" id={`fairy-tip-${plot}`} role="tooltip">
            {blessings.map(({ id, remaining }) => (
              <span key={id}>
                <strong>{EVENTS[id].label}</strong> ·{' '}
                {formatDuration(remaining)} left
                <br />
                {EVENTS[id].blessingHint}
              </span>
            ))}
          </span>
        </>
      )}
      <div className="bed-ground">
        <PlantBed plot={plot} plants={plants} />
        <span
          className="bed-gathering"
          aria-hidden
          data-testid={`gathering-${plot}`}
        >
          {GATHERING.slice(0, gathered).map(({ x, y, at }, i) => {
            // At night all but one of the flyers settle too.
            const asleep = night && at === 'air' && i > 0;
            return (
              <ButterflySprite
                key={i}
                id={plot}
                animate
                at={asleep ? 'plant' : at}
                pixel={1.4}
                seed={i + PLOTS[plot].order * 21}
                style={{ left: `${x}%`, top: asleep ? y + TO_BED : y }}
              />
            );
          })}
        </span>
        {golden >= GOLDEN.visitLevel && (
          <span
            aria-hidden
            className="golden-visit"
            data-testid={`golden-visit-${plot}`}
            style={{ animationDelay: `${-PLOTS[plot].order * 17}s` }}
          >
            <ButterflySprite
              id={plot}
              animate
              at="air"
              golden
              pixel={1.75}
              seed={PLOTS[plot].order}
            />
          </span>
        )}
        {plants > 0 && (
          <div className="critters">
            <div
              className="caterpillar-patch"
              data-testid={`caterpillars-${plot}`}
              data-shown={crawling}
              aria-hidden
            >
              {Array.from({ length: crawling }, (_, i) => (
                <CaterpillarSprite
                  key={i}
                  def={caterpillarSprites(plot)[INSTAR_PATTERN[i]]}
                  pixel={1.5}
                  style={{ animationDelay: `${-((i * 0.37) % 1.6)}s` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="bed-sign">
        <div className="bed-name">
          <BedName name={host} />
          <strong
            aria-label={`${plants} ${plants === 1 ? 'plant' : 'plants'}`}
            className="bed-count"
            role="img"
          >
            {plants}
          </strong>
        </div>
        <MoveKaleidoscopeButton plot={plot} />
      </div>
    </article>
  );
};

export default MeadowPlot;
