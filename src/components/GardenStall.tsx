import React from 'react';

import { STALL_HEIGHT, STALL_WIDTH } from '../game/marketSprites';
import MarketStall from './MarketStall';

const PIXEL = 3;

/** Your keepsakes, tiny, along the top of the counter. */
const TRINKETS = [
  ['#c48c54', '#7a4e2c'],
  ['#8fd0ea', '#d8548a'],
  ['#7ab8f2', '#25407e'],
  ['#f0d2a8', '#8f5838'],
  ['#c2bbac', '#6e6354'],
  ['#f0c458', '#b07a20'],
  ['#f4f8fb', '#6f9ad0'],
  ['#c47c50', '#8a3f5c'],
  ['#fbf0f6', '#a9a8cc'],
  ['#ffd27a', '#d96a36'],
];

/** The trader's stall, standing in the garden once they've moved in. */
const GardenStall = ({ at, phoneAt }: { at: string; phoneAt: string }) => (
  <span
    className="decor decor-stall"
    data-testid="garden-stall"
    style={{ '--at': at, '--at-phone': phoneAt } as React.CSSProperties}
    title="The trader has moved in"
  >
    <i className="ground-shade" />
    <MarketStall pixel={PIXEL} />
    <svg
      className="stall-trinkets"
      height={STALL_HEIGHT * PIXEL}
      shapeRendering="crispEdges"
      viewBox={`0 0 ${STALL_WIDTH} ${STALL_HEIGHT}`}
      width={STALL_WIDTH * PIXEL}
    >
      {TRINKETS.map(([light, dark], i) => (
        <g key={light}>
          <rect fill={light} height={1} width={1.4} x={6.2 + i * 2} y={14} />
          <rect fill={dark} height={1} width={1.4} x={6.2 + i * 2} y={15} />
        </g>
      ))}
    </svg>
  </span>
);

export default GardenStall;
