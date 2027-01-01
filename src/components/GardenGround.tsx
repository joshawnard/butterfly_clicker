import React, { useMemo, useState } from 'react';

import { BLEND_UPGRADE_IDS, UPGRADES, UpgradeId } from '../game/config';
import {
  FLOWER_PITCH,
  GardenGnome,
  PHONE_LEFTS,
  RECEDE,
  clearingAt,
  clearings,
  gardenDecor,
  onPhone,
  rowRise,
  stallLeft,
} from '../game/decor';
import { rowTile } from '../game/pixelArt';
import type { PlantSpriteDef } from '../game/plantSprites';
import { BEE, GROUND_SPRITES, frontRow } from '../game/scenerySprites';
import { GNOME_SPRITES, IDLE_GNOME } from '../game/villageSprites';
import GardenDecor from './GardenDecor';
import GardenStall from './GardenStall';
import SpriteImg from './SpriteImg';

const FRONT_PIXEL = 1.75;
const MAX_BEES = 5;

/** Sprite pixels from one flower to the next, less rowTile's gap of 3. */
const PLOT_WIDTH = FLOWER_PITCH / FRONT_PIXEL - 3;
/** Every flower in the middle of the same width, so clearings fit exactly. */
const inPlot = (def: PlantSpriteDef): PlantSpriteDef => {
  const spare = PLOT_WIDTH - def.rows[0].length;
  const before = '.'.repeat(Math.floor(spare / 2));
  const after = '.'.repeat(Math.ceil(spare / 2));
  return { ...def, rows: def.rows.map((row) => before + row + after) };
};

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

/** Each expansion's row, smaller the further back it is. */
const GROUND_STYLES = GROUND_SPRITES.map((defs, i) =>
  rowStyle(defs, 1.5 * RECEDE ** i, i * 23)
);

interface Props {
  expansions: number;
  /** Bees are home in the hive. */
  night: boolean;
  upgrades: UpgradeId[];
  /** Decides where the boulders and decorations stand. */
  seed: number;
  /** Counts days, as some of what's out changes daily. */
  day: number;
  /** The trader has moved in, stall and all. */
  stall: boolean;
  /** Who's tending the flowers, as a comma-separated list. */
  gnomes: string;
}

/**
 * The planted ground: a row for each expansion, and in front the flower of
 * every nectar blend you've bought, with bees by day once there are some.
 */
const GardenGround = ({
  expansions,
  night,
  upgrades,
  seed,
  day,
  gnomes,
  stall,
}: Props) => {
  // Only a strip planted while you watch grows in, not one that was here when
  // you came back to the garden.
  const [settled, setSettled] = useState(expansions);
  if (expansions < settled) setSettled(expansions);
  const { style, flowers, bees } = useMemo(() => {
    const owned = new Set(upgrades);
    const blends = BLEND_UPGRADE_IDS.filter((id) => owned.has(id)).map(
      (id) => UPGRADES[id].blend!
    );
    return {
      style: rowStyle(frontRow(blends).map(inPlot), FRONT_PIXEL),
      flowers: new Set(blends.map((b) => b.flower)).size,
      bees: Math.min(MAX_BEES, Math.ceil(blends.length / 5)),
    };
  }, [upgrades]);
  const decor = useMemo(
    () => gardenDecor(seed, expansions, upgrades, day, stall),
    [seed, expansions, upgrades, day, stall]
  );
  const helpers = gnomes && !night ? (gnomes.split(',') as GardenGnome[]) : [];
  const stallAt = stallLeft(seed);
  // On a phone the stall has the second place.
  const phone = onPhone(decor).slice(0, stall ? 1 : 2);

  return (
    <div>
      <div
        className="garden-turf"
        style={{ height: `${1.6 + rowRise(expansions)}rem` }}
      />
      {/* Furthest first, so nearer rows stand in front. */}
      {GROUND_STYLES.slice(0, expansions)
        .map((ground, i) => [
          <div
            key={`ground-${i}`}
            className={`garden-ground${i >= settled ? ' is-new' : ''}`}
            data-testid={`garden-ground-${i}`}
            style={
              {
                ...ground,
                '--row': i,
                '--rise': `${rowRise(i)}rem`,
              } as React.CSSProperties
            }
          />,
        ])
        .flat()
        .reverse()}
      <div className="garden-helpers" aria-hidden>
        {helpers.map((job, i) => (
          <span
            key={i}
            className="garden-gnome"
            data-testid="garden-gnome"
            style={{
              left: `${(i * 31 + 19 + (seed % 7)) % 80}%`,
              animationDuration: `${26 + i * 4}s`,
              animationDelay: `${-i * 5.3}s`,
            }}
          >
            <i className="ground-shade" />
            <SpriteImg
              def={job === 'idle' ? IDLE_GNOME : GNOME_SPRITES[job]}
              pixel={1.5}
            />
          </span>
        ))}
      </div>
      <div
        className="garden-flowers"
        data-flowers={flowers}
        data-testid="garden-flowers"
        style={
          {
            ...style,
            '--clear': clearings(
              [...decor.map((d) => d.left), ...(stall ? [stallAt] : [])]
                .sort((x, y) => x - y)
                .map((l) => `${l}%`)
            ),
            '--clear-phone': clearings(
              PHONE_LEFTS.slice(0, phone.length + (stall ? 1 : 0))
            ),
          } as React.CSSProperties
        }
      />
      <div className="garden-decor" aria-hidden>
        {decor.map((item) => (
          <GardenDecor
            key={item.kind === 'boulder' ? item.index : item.upgrade}
            item={item}
            phoneLeft={PHONE_LEFTS[phone.indexOf(item)]}
          />
        ))}
        {stall && (
          <GardenStall
            at={clearingAt(`${stallAt}%`)}
            phoneAt={clearingAt(PHONE_LEFTS[phone.length])}
          />
        )}
      </div>
      {Array.from({ length: night ? 0 : bees }, (_, i) => (
        <span
          key={i}
          aria-hidden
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
