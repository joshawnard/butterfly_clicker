import React from 'react';

import {
  STALL_HEIGHT,
  STALL_LAYERS,
  STALL_PALETTE,
  STALL_SPORES,
  STALL_WIDTH,
  StallLayer,
} from '../game/marketSprites';
import { PlantRect, plantToRects } from '../game/plantSprites';

const layerCache = new Map<StallLayer, PlantRect[]>();

const rectsFor = (layer: StallLayer): PlantRect[] => {
  let rects = layerCache.get(layer);
  if (!rects) {
    rects = plantToRects({
      name: layer,
      palette: STALL_PALETTE,
      rows: STALL_LAYERS[layer],
    });
    layerCache.set(layer, rects);
  }
  return rects;
};

const Layer = ({ layer }: { layer: StallLayer }) => (
  <g className={`stall-${layer}`} data-layer={layer}>
    {rectsFor(layer).map((r) => (
      <rect
        key={`${r.x},${r.y}`}
        x={r.x}
        y={r.y}
        width={r.w}
        height={1}
        fill={r.fill}
      />
    ))}
  </g>
);

/**
 * The Toadstool Market's stall. Its gills sway, the foxfire glows, the
 * trader blinks and spores drift up; `trades` changing makes the trader
 * nod and the cap puff spores. All of it holds still for reduced motion.
 */
const MarketStall = ({
  pixel = 3,
  trades = 0,
}: {
  pixel?: number;
  trades?: number;
}) => (
  <svg
    className="market-stall"
    data-testid="market-stall"
    viewBox={`0 0 ${STALL_WIDTH} ${STALL_HEIGHT}`}
    width={STALL_WIDTH * pixel}
    height={STALL_HEIGHT * pixel}
    shapeRendering="crispEdges"
    aria-hidden
  >
    <Layer layer="glow" />
    <Layer layer="base" />
    <Layer layer="gillsA" />
    <Layer layer="gillsB" />
    <Layer layer="bob" />
    <g key={`nod-${trades}`} className={trades > 0 ? 'stall-nod' : undefined}>
      <Layer layer="blink" />
    </g>
    {STALL_SPORES.map(({ x, delay }) => (
      <rect
        key={x}
        className="stall-spore"
        x={x}
        y={6}
        width={1}
        height={1}
        fill={STALL_PALETTE.W}
        style={{ animationDelay: `${delay}s` }}
      />
    ))}
    {trades > 0 && (
      <g key={`puff-${trades}`} className="stall-puff" data-testid="stall-puff">
        {[11, 15, 19].map((x) => (
          <rect
            key={x}
            x={x}
            y={5}
            width={1}
            height={1}
            fill={STALL_PALETTE.W}
            style={{ '--dx': `${(x - 15) / 2}px` } as React.CSSProperties}
          />
        ))}
      </g>
    )}
  </svg>
);

export default MarketStall;
