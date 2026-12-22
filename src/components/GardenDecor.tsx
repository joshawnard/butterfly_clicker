import React from 'react';

import { PLOT_IDS, PlotId, UPGRADES } from '../game/config';
import { BASK_SEC, DecorItem, basker, clearingAt } from '../game/decor';
import { BOULDERS, UPGRADE_DECOR } from '../game/decorSprites';
import { phaseAt } from '../game/daynight';
import { useGame } from '../useGame';
import ButterflySprite from './ButterflySprite';
import SpriteImg from './SpriteImg';

const PIXEL = 2.25;

/** Butterflies sunning on boulders, or sipping at the puddling dishes. */
const Baskers = ({ item }: { item: DecorItem }) => {
  const { state } = useGame();
  const dish = item.kind === 'upgrade' && item.upgrade === 'puddlingDishes';
  if (item.kind !== 'boulder' && !dish) return null;
  // They need the sun, so they're up from sunrise until dusk.
  const { phase } = phaseAt(state.clock);
  if (phase !== 'dawn' && phase !== 'day') return null;
  const species = PLOT_IDS.filter((id) => state.plots[id].kaleidoscopes > 0);
  const spots = item.kind === 'boulder' ? [item.index] : [20, 21];
  const who: [number, number, PlotId | null][] = spots.map((spot) => {
    // Each keeps its own time, so they don't all leave at once.
    const stretch = Math.floor((state.clock + spot * 13) / BASK_SEC);
    return [spot, stretch, basker(state.gardenSeed, spot, stretch, species)];
  });
  return who.map(
    ([spot, stretch, id], i) =>
      id && (
        <span
          key={`${spot}-${stretch}`}
          className={dish ? `basker puddler-${i}` : 'basker'}
          data-testid="basker"
        >
          {/* Wings open flat to the sun; closed while they drink. */}
          <ButterflySprite
            frame={dish ? 'closed' : 'open'}
            id={id}
            pixel={1.5}
          />
        </span>
      )
  );
};

/** One boulder or garden upgrade, standing among the flowers. */
const GardenDecor = ({
  item,
  phoneLeft,
}: {
  item: DecorItem;
  /** Where it stands on a phone, if there's room for it. */
  phoneLeft?: string;
}) => {
  const def =
    item.kind === 'boulder'
      ? BOULDERS[item.shape]
      : UPGRADE_DECOR[item.upgrade];
  const name = item.kind === 'boulder' ? 'boulder' : item.upgrade;
  return (
    <span
      className={`decor decor-${name}${phoneLeft ? '' : ' decor-wide'}`}
      data-testid={`decor-${name}`}
      style={
        {
          '--at': clearingAt(`${item.left}%`),
          '--at-phone': phoneLeft && clearingAt(phoneLeft),
        } as React.CSSProperties
      }
      title={item.kind === 'upgrade' ? UPGRADES[item.upgrade].label : undefined}
    >
      <i className="ground-shade" />
      <SpriteImg
        className={item.flip ? 'flipped' : undefined}
        def={def}
        pixel={PIXEL}
      />
      <Baskers item={item} />
    </span>
  );
};

export default GardenDecor;
