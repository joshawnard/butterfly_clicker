import { useGame } from '../useGame';
import {
  MAP_HEIGHT,
  MAP_WIDTH,
  Point,
  legDots,
  mapPicture,
  placeOf,
  pointOnLeg,
} from '../game/journeyMap';
import { HOME, STOPS, StopId, placeName } from '../game/journeyRoute';
import { pictureUrl } from '../game/pixelArt';
import ButterflySprite from './ButterflySprite';

/** Each place once: Texas and Canada are on the way there and back. */
const SIGNS = STOPS.map((s, i) => ({ id: s.id, stop: i })).filter(
  ({ id }) => id !== 'texasSpring' && id !== 'home'
);
/** The way north runs to the east, so those names go on the right. */
const ON_RIGHT: readonly StopId[] = [
  'mexico',
  'arkansas',
  'illinois',
  'wisconsin',
];
/** Every leg after this one heads north, and has a greener path. */
const MEXICO = STOPS.findIndex((s) => s.id === 'mexico');

/** A few of the party, in map pixels up and right of where it is, so the
 *  names stay clear. */
const PARTY = [
  { x: 0, y: -5, pixel: 2 },
  { x: 8, y: -8, pixel: 1.25 },
  { x: 9, y: -2, pixel: 1.25 },
];

const place = ({ x, y }: Point) => ({
  left: `${((x + 0.5) / MAP_WIDTH) * 100}%`,
  top: `${((y + 0.5) / MAP_HEIGHT) * 100}%`,
});

/** Where your Monarchs are, how far they've come and what's ahead. */
const JourneyMap = () => {
  const { at, leg, sent } = useGame().state.journey;
  const flown = leg ? 1 - leg.left / leg.total : 0;
  const party = leg ? pointOnLeg(leg.to, flown) : placeOf(at);
  const where = leg
    ? leg.left > 0
      ? `on the way from ${placeName(leg.to - 1)} to ${placeName(leg.to)}`
      : `in ${placeName(leg.to)}`
    : `in ${placeName(at)}`;

  return (
    <div
      aria-label={`Map of the journey: your Monarchs are ${where}`}
      className="journey-map"
      data-testid="journey-map"
      role="img"
    >
      <img alt="" draggable={false} src={pictureUrl(mapPicture())} />
      <svg
        aria-hidden
        shapeRendering="crispEdges"
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      >
        {STOPS.slice(1).map((s, i) => {
          const to = i + 1;
          const share = to <= at ? 1 : leg?.to === to ? flown : 0;
          return (
            <g key={s.id}>
              {legDots(to, 2.5)
                .filter((d) => d.share >= share)
                .map((d) => (
                  <rect
                    key={d.share}
                    className={to > MEXICO ? 'path-north' : 'path-south'}
                    height={1}
                    width={1}
                    x={d.x}
                    y={d.y}
                  />
                ))}
              {legDots(to, 1)
                .filter((d) => d.share < share)
                .map((d) => (
                  <rect
                    key={d.share}
                    className="path-flown"
                    height={1}
                    width={1}
                    x={d.x}
                    y={d.y}
                  />
                ))}
            </g>
          );
        })}
      </svg>
      {SIGNS.map(({ id, stop }) => {
        const been = sent > 0 && (stop <= at || at === HOME);
        const side = ON_RIGHT.includes(id) ? 'is-right' : 'is-left';
        return (
          <span
            key={id}
            className={`map-stop ${side}${been ? ' is-been' : ''}`}
            style={place(placeOf(stop))}
          >
            <i />
            <b>
              {placeName(stop)}
              {been && ' ✓'}
            </b>
          </span>
        );
      })}
      {PARTY.map(({ x, y, pixel }, i) => (
        <span
          key={i}
          className="map-party"
          style={place({ x: party.x + x, y: party.y + y })}
        >
          <ButterflySprite
            animate
            at="air"
            id="milkweed"
            pixel={pixel}
            seed={i}
          />
        </span>
      ))}
    </div>
  );
};

export default JourneyMap;
