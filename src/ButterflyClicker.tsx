import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';

import Achievements from './components/Achievements';
import Buildings from './components/Buildings';
import FlowerGarden from './components/FlowerGarden';
import Icon, { IconText } from './components/Icon';
import Journey from './components/Journey';
import Market from './components/Market';
import Gnomes from './components/Gnomes';
import MushroomGarden from './components/MushroomGarden';
import Shrine from './components/Shrine';
import Journal, { Toast } from './components/Journal';
import MaterialsPanel from './components/MaterialsPanel';
import OfflineBanner from './components/OfflineBanner';
import Meadow from './components/Meadow';
import Plots from './components/Plots';
import ResourceBar, { NectarCard } from './components/ResourceBar';
import Settings from './components/Settings';
import Sighting from './components/Sighting';
import Store from './components/Store';
import TopBar from './components/TopBar';
import VillageScene from './components/VillageScene';
import { hasArrived, journeyOpen } from './game/journey';
import { hasRareDeal } from './game/trader';
import { GameProvider } from './GameContext';
import { useGame } from './useGame';
import {
  ACHIEVEMENT_IDS,
  PLOT_IDS,
  PlotId,
  UPGRADES,
  wonderUpgradeId,
} from './game/config';
import { shade, skyLight } from './game/daynight';
import { grassTile } from './game/bed';
import { pictureUrl } from './game/pixelArt';
import { DeepPartial, GameState, TextSize } from './game/state';
import {
  availableBuildings,
  availableUpgrades,
  bestDeal,
  plotsNeedingYou,
  canAfford,
  canFillOrder,
  hasUpgrade,
} from './game/selectors';

/** Root font size for each text-size setting, relative to the browser's. */
const TEXT_SCALE: Record<TextSize, string> = {
  compact: '81.25%',
  normal: '93.75%',
  large: '106.25%',
  xlarge: '125%',
};

/** Light, dark or the device's choice, as data-theme on the page root. */
const useTheme = () => {
  const { state } = useGame();
  const theme = state.settings.theme;
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'auto') delete root.dataset.theme;
    else root.dataset.theme = theme;
  }, [theme]);
};

/** The chosen lettering, as data-font on the page root. */
const useFont = () => {
  const { state } = useGame();
  const { font } = state.settings;
  useEffect(() => {
    document.documentElement.dataset.font = font;
  }, [font]);
};

/** Everything is sized in rem, so the root font size scales the whole UI. */
const useTextSize = () => {
  const { state } = useGame();
  const size = state.settings.textSize;
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = TEXT_SCALE[size];
    root.dataset.textSize = size;
  }, [size]);
};

type TabId =
  | 'garden'
  | 'village'
  | 'market'
  | 'journey'
  | 'shrine'
  | 'upgrades'
  | 'progress'
  | 'settings';

interface Tab {
  id: TabId;
  label: string;
  icon: string;
  visible: boolean;
  badge?: string | number;
}

const useTabs = (): Tab[] => {
  const { state } = useGame();
  const upgrades = availableUpgrades(state);
  const affordable = upgrades.filter((id) =>
    canAfford(state, UPGRADES[id].cost)
  ).length;
  return [
    {
      id: 'garden',
      label: 'Garden',
      icon: '🌱',
      visible: true,
      // Plots with a release or a ready chrysalis waiting.
      badge: plotsNeedingYou(state) || undefined,
    },
    {
      id: 'village',
      label: 'Village',
      icon: '🏡',
      visible:
        hasUpgrade(state, 'gnomeVillage') ||
        availableBuildings(state).length > 0,
    },
    {
      id: 'market',
      label: 'Market',
      icon: '🍄',
      visible: hasUpgrade(state, 'tradingPost'),
      // Nudge: something rare you can buy, an order you can fill, or a price
      // well below usual.
      badge: hasRareDeal(state)
        ? '✨'
        : canFillOrder(state)
          ? '📜'
          : bestDeal(state)
            ? '🔥'
            : undefined,
    },
    {
      id: 'journey',
      label: 'Journey',
      icon: '🧭',
      visible: journeyOpen(state),
      // Something has come from your Monarchs.
      badge: hasArrived(state) ? '!' : undefined,
    },
    {
      id: 'shrine',
      label: 'Shrine',
      icon: '🛕',
      visible: hasUpgrade(state, 'shrine'),
      // Nudge: a deity to pick, or a finished wonder's gift to accept.
      badge:
        !state.devotion.deity ||
        (state.devotion.complete &&
          !hasUpgrade(state, wonderUpgradeId(state.devotion.deity)))
          ? '!'
          : undefined,
    },
    {
      id: 'upgrades',
      label: 'Upgrades',
      icon: '✨',
      // Stays once you've bought one, even with nothing left to buy.
      visible: upgrades.length > 0 || state.upgrades.length > 0,
      badge: affordable || undefined,
    },
    {
      id: 'progress',
      label: 'Progress',
      icon: '🏆',
      visible: true,
      badge: `${state.achievements.length}/${ACHIEVEMENT_IDS.length}`,
    },
    { id: 'settings', label: 'Settings', icon: '⚙️', visible: true },
  ];
};

/**
 * A tab opens at its top: if you'd scrolled down the last one, this scrolls
 * back up to where the new one starts, just under the tabs.
 */
const useOpensAtTop = (active: TabId) => {
  const head = useRef<HTMLDivElement>(null);
  const shown = useRef(active);
  useLayoutEffect(() => {
    if (shown.current === active) return;
    shown.current = active;
    const page = head.current?.nextElementSibling;
    if (!head.current || !page) return;
    const hidden =
      head.current.getBoundingClientRect().bottom -
      page.getBoundingClientRect().top;
    if (hidden > 0) window.scrollBy({ top: -hidden, behavior: 'instant' });
  }, [active]);
  return head;
};

/**
 * The plot shown close up: the one you picked, or else your newest. A new
 * plot is picked as soon as you clear it, ready to plant.
 */
const useTended = () => {
  const { state } = useGame();
  const unlocked = PLOT_IDS.filter((id) => state.plots[id].unlocked);
  const [picked, setPicked] = useState<PlotId | null>(null);
  const [seen, setSeen] = useState(unlocked.length);
  if (seen !== unlocked.length) {
    setSeen(unlocked.length);
    setPicked(null);
  }
  const tended =
    picked && state.plots[picked].unlocked ? picked : (unlocked.at(-1) ?? null);
  return [tended, setPicked] as const;
};

/** The same grass under the Flower Garden and every plot. */
const GRASS = {
  '--grass': `url("${pictureUrl(grassTile())}")`,
} as React.CSSProperties;

/** How dark and how warm the light is, in small steps: the whole page takes
 *  its colours from these. The last two are for shade under things. */
const lightVars = (clock: number) => {
  const { night, glow } = skyLight(clock);
  const { lean, cast } = shade(clock);
  return {
    '--night': Math.round(night * 50) / 50,
    '--glow': Math.round(glow * 50) / 50,
    '--lean': Math.round(lean * 10) / 10,
    '--cast': Math.round(cast * 10) / 10,
  } as React.CSSProperties;
};

const Game = () => {
  const { state } = useGame();
  useTextSize();
  useTheme();
  useFont();
  const tabs = useTabs().filter((t) => t.visible);
  const [selected, setSelected] = useState<TabId>('garden');
  const active = tabs.some((t) => t.id === selected) ? selected : 'garden';
  const headRef = useOpensAtTop(active);
  const [tended, setTended] = useTended();
  // In the meadow, tabs go on top and the Flower Garden runs into the beds, so
  // it's part of the Garden tab. With cards, it stays above every tab.
  const meadow = state.settings.gardenLook === 'meadow';

  const garden = <FlowerGarden key="garden" />;
  const head = (
    <div className="sticky-head" key="head" ref={headRef}>
      <nav className="tabs" role="tablist" aria-label="Game sections">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            aria-controls={`panel-${tab.id}`}
            aria-selected={active === tab.id}
            className="tab"
            id={`tab-${tab.id}`}
            onClick={() => setSelected(tab.id)}
            role="tab"
            type="button"
          >
            <span aria-hidden>
              <Icon char={tab.icon} />
            </span>{' '}
            {tab.label}
            {tab.badge !== undefined && (
              <span className="tab-badge">
                <IconText text={String(tab.badge)} />
              </span>
            )}
          </button>
        ))}
      </nav>
    </div>
  );

  const sky = skyLight(state.clock);
  const classes = [
    'App',
    meadow && 'App-meadow',
    sky.night > 0.6 && 'App-dark-sky',
    sky.morning && 'App-morning',
  ];

  return (
    <div
      className={classes.filter(Boolean).join(' ')}
      style={{ ...(meadow ? GRASS : {}), ...lightVars(state.clock) }}
    >
      <TopBar />

      <div className="layout">
        <aside className="side">
          <NectarCard />
          <ResourceBar />
          <MaterialsPanel />
        </aside>

        <main className="main">
          <OfflineBanner />
          {meadow ? [head, active === 'garden' && garden] : [garden, head]}

          <div
            aria-labelledby={`tab-${active}`}
            className="tab-panel"
            id={`panel-${active}`}
            role="tabpanel"
          >
            {active === 'garden' &&
              (meadow ? (
                <Meadow tended={tended} onTend={setTended} />
              ) : (
                <Plots />
              ))}
            {active === 'village' && (
              <div className="village-page">
                {/* Pinned, so you see each building go up as you press Build. */}
                <div className="village-cols">
                  <div className="village-side">
                    <div className="village-view">
                      <VillageScene />
                    </div>
                    <MushroomGarden />
                  </div>
                  <Gnomes />
                  <Buildings />
                </div>
              </div>
            )}
            {active === 'market' && <Market />}
            {active === 'journey' && <Journey />}
            {active === 'shrine' && <Shrine />}
            {active === 'upgrades' && <Store />}
            {active === 'progress' && <Achievements />}
            {active === 'settings' && <Settings />}
          </div>
        </main>

        <aside className="feed">
          <Journal />
        </aside>
      </div>

      <Sighting />
      <Toast />
    </div>
  );
};

interface Props {
  /** Start from a fresh game with these overrides (tests and fixtures). */
  initialState?: DeepPartial<GameState>;
  persist?: boolean;
  autoTick?: boolean;
}

const ButterflyClicker = (props: Props) => (
  <GameProvider {...props}>
    <Game />
  </GameProvider>
);

export default ButterflyClicker;
