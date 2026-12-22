import React, { useMemo } from 'react';

import { BLEND_UPGRADE_IDS, UPGRADES, UpgradeId } from '../game/config';
import { rowTile } from '../game/pixelArt';
import type { PlantSpriteDef } from '../game/plantSprites';
import { BEE, GROUND_SPRITES, frontRow } from '../game/scenerySprites';
import SpriteImg from './SpriteImg';

const FRONT_PIXEL = 1.75;
const MAX_BEES = 5;

/** A row of plants as one repeating image. */
const rowStyle = (
  defs: PlantSpriteDef[],
  pixel: number,
  shift = 0
): React.CSSProperties => {
  const { url, width, height } = rowTile(defs);
  return {
    height: height * pixel,
    backgroundImage: `url("${url}")`,
    backgroundPosition: `${-shift}px bottom`,
    backgroundSize: `${width * pixel}px ${height * pixel}px`,
  };
};

/** Each row back is this much smaller, and that much closer to the last. */
const RECEDE = 0.86;
/** Rem from the first row up to row `i`: the gaps close with distance. */
const rowRise = (i: number) => (1.15 * (1 - RECEDE ** i)) / (1 - RECEDE);

/** Each expansion's row, smaller the further back it is. */
const GROUND_STYLES = GROUND_SPRITES.map((defs, i) =>
  rowStyle(defs, 1.5 * RECEDE ** i, i * 23)
);

interface Props {
  expansions: number;
  upgrades: UpgradeId[];
}

/**
 * The planted ground: a row for each expansion, and in front the flower of
 * every nectar blend you've bought, with bees once there are some.
 */
const GardenGround = ({ expansions, upgrades }: Props) => {
  const { style, flowers, bees } = useMemo(() => {
    const owned = new Set(upgrades);
    const blends = BLEND_UPGRADE_IDS.filter((id) => owned.has(id)).map(
      (id) => UPGRADES[id].blend!
    );
    return {
      style: rowStyle(frontRow(blends), FRONT_PIXEL),
      flowers: new Set(blends.map((b) => b.flower)).size,
      bees: Math.min(MAX_BEES, Math.ceil(blends.length / 5)),
    };
  }, [upgrades]);

  return (
    <div aria-hidden>
      <div
        className="garden-turf"
        style={{ height: `${1.6 + rowRise(expansions)}rem` }}
      />
      {/* Furthest first, so nearer rows stand in front. */}
      {GROUND_STYLES.slice(0, expansions)
        .map((ground, i) => (
          <div
            key={i}
            className="garden-ground"
            data-testid={`garden-ground-${i}`}
            style={
              {
                ...ground,
                '--row': i,
                '--rise': `${rowRise(i)}rem`,
              } as React.CSSProperties
            }
          />
        ))
        .reverse()}
      <div
        className="garden-flowers"
        data-flowers={flowers}
        data-testid="garden-flowers"
        style={style}
      />
      {Array.from({ length: bees }, (_, i) => (
        <span
          key={i}
          className="bee"
          style={{
            left: `${(i * 23 + 6) % 85}%`,
            animationDelay: `${-i * 3.1}s`,
            animationDuration: `${11 + i * 2}s`,
          }}
        >
          <SpriteImg def={BEE} pixel={1.5} />
        </span>
      ))}
    </div>
  );
};

export default React.memo(GardenGround);
