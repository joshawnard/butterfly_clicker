import React from 'react';

import {
  ACHIEVEMENTS,
  AchievementId,
  MilestoneAchievementId,
  PLOT_IDS,
  PLOTS,
} from '../game/config';
import { chrysalisSprites } from '../game/chrysalisSprites';
import { DEITY_SPRITES, WONDER_SPRITES } from '../game/deitySprites';
import { FLOWER_SPRITES } from '../game/flowerSprites';
import { ICON_SPRITES } from '../game/iconSprites';
import { MUSHROOM_SPRITES } from '../game/mushroomSprites';
import { PLANT_SPRITES, PlantSpriteDef } from '../game/plantSprites';
import { BUILDING_SPRITES } from '../game/isoSprites';
import { GNOME_SPRITES, IDLE_GNOME } from '../game/villageSprites';
import ButterflySprite from './ButterflySprite';
import SpriteImg from './SpriteImg';

/** Badges draw their picture about this many pixels across. */
const SIZE = 26;

const MILESTONE_ART: Record<MilestoneAchievementId, PlantSpriteDef> = {
  firstSprout: ICON_SPRITES['🌱'],
  metamorphosis: ICON_SPRITES['🦋'],
  firstRelease: ICON_SPRITES['🌼'],
  allPlots: PLANT_SPRITES.milkweed,
  clicker: ICON_SPRITES['✨'],
  clickFiend: ICON_SPRITES['🔥'],
  firstGnome: IDLE_GNOME,
  hamlet: BUILDING_SPRITES.gnomeHut,
  village: BUILDING_SPRITES.toadstoolCottage,
  prismatic: ICON_SPRITES['🔶'],
  swarm: ICON_SPRITES['🦋'],
  gardenOfWonders: FLOWER_SPRITES['Purple Coneflower'],
  tycoon: ICON_SPRITES['🍯'],
  openForBusiness: ICON_SPRITES['📜'],
  marketRegular: ICON_SPRITES['🏆'],
  town: BUILDING_SPRITES.burrowHouse,
  gnomeCity: BUILDING_SPRITES.potteryKiln,
  gnomeKingdom: BUILDING_SPRITES.gemWorkshop,
  gnomeEmpire: IDLE_GNOME,
  gardenInMotion: FLOWER_SPRITES['Purple Coneflower'],
  skyFullOfWings: ICON_SPRITES['🦋'],
  thousandfold: ICON_SPRITES['🦋'],
  greenThumb: ICON_SPRITES['🌱'],
  jungle: PLANT_SPRITES.pipevine,
  helpingHand: chrysalisSprites('milkweed')[0],
  wingUnfolder: chrysalisSprites('milkweed')[1],
  treeKeeper: chrysalisSprites('willow')[1],
  tirelessFingers: ICON_SPRITES['🔥'],
  merchantFriend: ICON_SPRITES['📜'],
  roomToGrow: ICON_SPRITES['🌼'],
  asFarAsYouCanSee: ICON_SPRITES['🌼'],
  fullShelves: BUILDING_SPRITES.materialShed,
  handmade: ICON_SPRITES['🔶'],
  masterCrafter: ICON_SPRITES['🏆'],
  masterpiece: ICON_SPRITES['🏆'],
  devotedFriend: DEITY_SPRITES.earth,
  chosenOne: DEITY_SPRITES.sun,
  everyDeity: DEITY_SPRITES.water,
  pantheon: WONDER_SPRITES.sun,
  eventful: ICON_SPRITES['✨'],
  neverADullDay: ICON_SPRITES['✨'],
  billionASecond: ICON_SPRITES['🍯'],
  trillionASecond: ICON_SPRITES['🍯'],
  newSeason: ICON_SPRITES['🌱'],
  fourSeasons: WONDER_SPRITES.earth,
};

const artFor = (id: AchievementId): PlantSpriteDef => {
  const { test } = ACHIEVEMENTS[id];
  switch (test?.kind) {
    case undefined:
      return MILESTONE_ART[id as MilestoneAchievementId];
    case 'hatched':
      return ICON_SPRITES['🦋'];
    case 'earned':
      return ICON_SPRITES['🍯'];
    case 'band':
      return PLANT_SPRITES[
        PLOT_IDS.find((plot) => PLOTS[plot].band === test.band)!
      ];
    case 'foraged':
      return ICON_SPRITES['🍄'];
    case 'foragers':
      return GNOME_SPRITES.forager;
    case 'mushroomKinds':
      return Object.values(MUSHROOM_SPRITES)[0];
    case 'fullPantry':
      return BUILDING_SPRITES.mushroomBasket;
    case 'devoted':
      return Object.values(DEITY_SPRITES)[0];
    case 'wonder':
      return WONDER_SPRITES[test.deity];
    default:
      return ICON_SPRITES['✨'];
  }
};

/** An achievement's picture: in colour once earned, a silhouette until then. */
const AchievementBadge = ({
  id,
  earned,
}: {
  id: AchievementId;
  earned: boolean;
}) => {
  const { test } = ACHIEVEMENTS[id];
  const art = test?.kind === 'released' ? null : artFor(id);
  return (
    <span className={earned ? 'medal medal-earned' : 'medal'} aria-hidden>
      {art ? (
        <SpriteImg
          def={art}
          pixel={SIZE / Math.max(art.rows.length, art.rows[0].length)}
        />
      ) : (
        test?.kind === 'released' && (
          <ButterflySprite id={test.plot} pixel={1.5} />
        )
      )}
    </span>
  );
};

export default React.memo(AchievementBadge);
