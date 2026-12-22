import React, { useState } from 'react';

import { useGame } from '../useGame';
import {
  BUILDINGS,
  BUILDING_IDS,
  BuildingId,
  JOBS,
  JOB_IDS,
} from '../game/config';
import { villageGround } from '../game/bed';
import { BUILDING_SPRITES, TREES } from '../game/isoSprites';
import { pictureUrl } from '../game/pixelArt';
import type { PlantSpriteDef } from '../game/plantSprites';
import { MUSHROOM_SPRITES } from '../game/mushroomSprites';
import { MUSHROOMS } from '../game/mushrooms';
import {
  clusterLayout,
  ownedMushrooms,
  settlementTitle,
  unemployed,
} from '../game/selectors';
import {
  GLADE,
  Spot,
  VILLAGE,
  buildingSpot,
  buildingsShown,
  gnomeSpot,
  gnomesShown,
  mushroomSpot,
  treeSpots,
  villageZoom,
} from '../game/village';
import { GNOME_SPRITES, IDLE_GNOME } from '../game/villageSprites';
import SpriteImg from './SpriteImg';

/** Gnomes are drawn a little smaller than their houses. */
const GNOME_SCALE = 0.72;

let ground: React.CSSProperties | undefined;
const groundStyle = () =>
  (ground ??= {
    backgroundImage: `url("${pictureUrl(villageGround(VILLAGE.width, VILLAGE.height, GLADE))}")`,
  });

/** Stands a sprite on its spot; nearer ones go in front. */
const stand = (
  { x, y }: Spot,
  def: PlantSpriteDef,
  scale = 1
): React.CSSProperties => ({
  left: `${50 + (x / VILLAGE.width) * 100}%`,
  top: `${50 + (y / VILLAGE.height) * 100}%`,
  width: `${((def.rows[0].length * scale) / VILLAGE.width) * 100}%`,
  zIndex: Math.round(y + VILLAGE.height),
});

/**
 * What's gone up since you opened the tab. The newest of a kind hops each
 * time you build one, even when the village is too full to draw another.
 */
const useNews = () => {
  const { buildings } = useGame().state;
  const [opened] = useState(buildings);
  const [seen, setSeen] = useState(buildings);
  const [newest, setNewest] = useState<BuildingId | null>(null);
  if (seen !== buildings) {
    const built = BUILDING_IDS.find((id) => buildings[id] > seen[id]);
    setSeen(buildings);
    if (built) setNewest(built);
  }
  return { newest, isNew: (id: BuildingId) => buildings[id] > opened[id] };
};

/** The village from above: it fills up as you build and hire. */
const VillageScene = () => {
  const { state } = useGame();
  const { newest, isNew } = useNews();
  const buildings = BUILDING_IDS.flatMap((id) =>
    Array.from({ length: buildingsShown(id, state.buildings[id]) }, (_, i) => ({
      id,
      i,
      spot: buildingSpot(id, i),
    }))
  );
  const gnomes: { key: string; def: PlantSpriteDef; label: string }[] = [
    ...Array.from({ length: gnomesShown(unemployed(state)) }, (_, i) => ({
      key: `idle-${i}`,
      def: IDLE_GNOME,
      label: 'Unemployed',
    })),
    ...JOB_IDS.flatMap((job) =>
      Array.from({ length: gnomesShown(state.jobs[job]) }, (_, i) => ({
        key: `${job}-${i}`,
        def: GNOME_SPRITES[job],
        label: `${JOBS[job].label} ×${state.jobs[job]}`,
      }))
    ),
  ];
  if (buildings.length === 0 && gnomes.length === 0) return null;
  const mushrooms = clusterLayout(ownedMushrooms(state), state.jobs.forager);
  // Where the view is short, on a phone, it slides over to the newest.
  const newestSpot = buildings.filter((b) => b.id === newest).at(-1)?.spot;
  const look = Math.max(-1, Math.min(1, (newestSpot?.y ?? 0) / 70));
  const zoom = villageZoom([
    ...buildings.map((b) => b.spot),
    ...mushrooms.map((_, i) => mushroomSpot(i)),
  ]);

  return (
    <div
      className="village-scene"
      data-testid="village-scene"
      role="img"
      aria-label={`${settlementTitle(state)}: your buildings and gnomes`}
    >
      <div
        className="village-land"
        data-zoom={zoom}
        style={
          {
            ...groundStyle(),
            '--zoom': zoom,
            '--look': look,
          } as React.CSSProperties
        }
      >
        {treeSpots(state.buildings).map(({ kind, ...spot }) => (
          <SpriteImg
            key={`${spot.x},${spot.y}`}
            className="village-thing"
            def={TREES[kind]}
            style={stand(spot, TREES[kind])}
          />
        ))}
        {buildings.map(({ id, i, spot }) => {
          const count = state.buildings[id];
          const hops = isNew(id) && i === buildingsShown(id, count) - 1;
          return (
            <SpriteImg
              // A new key each time, so it hops again.
              key={hops ? `${id}-${i}-${count}` : `${id}-${i}`}
              className={hops ? 'village-thing village-new' : 'village-thing'}
              data={{ 'data-building': id }}
              def={BUILDING_SPRITES[id]}
              style={stand(spot, BUILDING_SPRITES[id])}
              title={`${BUILDINGS[id].label} ×${count}`}
            />
          );
        })}
        {mushrooms.map((kind, i) => (
          <SpriteImg
            key={i}
            className="village-thing"
            data={{ 'data-mushroom': kind }}
            def={MUSHROOM_SPRITES[kind]}
            style={stand(mushroomSpot(i), MUSHROOM_SPRITES[kind], 0.85)}
            title={MUSHROOMS[kind].name}
          />
        ))}
        {gnomes.map(({ key, def, label }, i) => (
          <span
            key={key}
            className="village-thing"
            style={{
              ...stand(gnomeSpot(i), def, GNOME_SCALE),
              // Just in front of a house on the same spot, so it isn't lost.
              zIndex: Math.round(gnomeSpot(i).y + VILLAGE.height + 9),
            }}
          >
            <SpriteImg
              className="village-gnome"
              data={{ 'data-gnome': key }}
              def={def}
              style={{ animationDelay: `${-((i * 1.7) % 6)}s` }}
              title={label}
            />
          </span>
        ))}
      </div>
    </div>
  );
};

export default VillageScene;
