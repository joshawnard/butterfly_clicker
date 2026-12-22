import React from 'react';

import { useGame } from '../useGame';
import {
  BUILDINGS,
  BUILDING_IDS,
  BuildingId,
  JOBS,
  JOB_IDS,
} from '../game/config';
import type { PlantSpriteDef } from '../game/plantSprites';
import { settlementTitle, unemployed } from '../game/selectors';
import {
  BUILDING_SPRITES,
  GNOME_SPRITES,
  IDLE_GNOME,
} from '../game/villageSprites';
import SpriteImg from './SpriteImg';

/** Houses fill the street as you build more; other buildings stand once. */
const housesShown = (count: number) =>
  count >= 25 ? 3 : count >= 8 ? 2 : Math.min(count, 1);
/** Gnomes drawn per job: more hands, up to three. */
const gnomesShown = (count: number) =>
  count >= 20 ? 3 : count >= 6 ? 2 : Math.min(count, 1);

/** The village as it stands: what you've built and who's at work. */
const VillageScene = () => {
  const { state } = useGame();
  const buildings: BuildingId[] = BUILDING_IDS.flatMap((id) => {
    const count = state.buildings[id];
    const shown =
      BUILDINGS[id].category === 'housing'
        ? housesShown(count)
        : Math.min(count, 1);
    return Array.from({ length: shown }, () => id);
  });
  const gnomes: { key: string; def: PlantSpriteDef; label: string }[] = [
    ...JOB_IDS.flatMap((job) =>
      Array.from({ length: gnomesShown(state.jobs[job]) }, (_, i) => ({
        key: `${job}-${i}`,
        def: GNOME_SPRITES[job],
        label: JOBS[job].label,
      }))
    ),
    ...Array.from({ length: gnomesShown(unemployed(state)) }, (_, i) => ({
      key: `idle-${i}`,
      def: IDLE_GNOME,
      label: 'Unemployed',
    })),
  ];
  if (buildings.length === 0 && gnomes.length === 0) return null;

  return (
    <div
      className="village-scene"
      data-testid="village-scene"
      role="img"
      aria-label={`${settlementTitle(state)}: your buildings and gnomes`}
    >
      <div className="village-buildings">
        {buildings.map((id, i) => (
          <SpriteImg
            key={`${id}-${i}`}
            data={{ 'data-building': id }}
            def={BUILDING_SPRITES[id]}
            pixel={2.5}
            title={`${BUILDINGS[id].label} ×${state.buildings[id]}`}
          />
        ))}
      </div>
      <div className="village-gnomes">
        {gnomes.map(({ key, def, label }, i) => (
          <span
            key={key}
            className="village-gnome"
            style={{ animationDelay: `${-((i * 1.7) % 6)}s` }}
          >
            <SpriteImg
              data={{ 'data-gnome': key }}
              def={def}
              pixel={1.75}
              title={label}
            />
          </span>
        ))}
      </div>
    </div>
  );
};

export default VillageScene;
