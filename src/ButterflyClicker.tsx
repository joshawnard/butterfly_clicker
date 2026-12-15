import React, { useEffect, useRef, useState } from 'react';

import Achievements from './components/Achievements';
import Buildings from './components/Buildings';
import FlowerGarden from './components/FlowerGarden';
import GardenStrip from './components/GardenStrip';
import Market from './components/Market';
import Gnomes from './components/Gnomes';
import MushroomGarden from './components/MushroomGarden';
import Shrine from './components/Shrine';
import Journal, { Toast } from './components/Journal';
import MaterialsPanel from './components/MaterialsPanel';
import OfflineBanner from './components/OfflineBanner';
import Plots from './components/Plots';
import ResourceBar from './components/ResourceBar';
import Settings from './components/Settings';
import Store from './components/Store';
import { GameProvider } from './GameContext';
import { useGame } from './useGame';
import {
  ACHIEVEMENT_IDS,
  RESOURCES,
  UPGRADES,
  wonderUpgradeId,
} from './game/config';
import { DeepPartial, GameState, TextSize } from './game/state';
import {
  availableBuildings,
  availableUpgrades,
  bestDeal,
  plotsNeedingYou,
  canAfford,
  gardenIncome,
  hasUpgrade,
  settlementTitle,
} from './game/selectors';
import butterflyImg from './images/blue-butterfly.png';

/** Root font size for each text-size setting, relative to the browser's. */
const TEXT_SCALE: Record<TextSize, string> = {
  compact: '81.25%',
  normal: '93.75%',
  large: '106.25%',
  xlarge: '125%',
};

/** Everything is sized in rem, so the root font size scales the whole UI. */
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
      // Nudge: a price well below usual right now.
      badge: bestDeal(state) ? '🔥' : undefined,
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
      visible: upgrades.length > 0,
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

const TopBar = () => {
  // Things that stick under the top bar need its height, which changes
  // with the text size setting.
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() =>
      document.documentElement.style.setProperty(
        '--topbar-h',
        `${el.getBoundingClientRect().height}px`
      )
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { state, fmtRate } = useGame();
  return (
    <header ref={bar} className="topbar">
      <div className="brand">
        <img src={butterflyImg} alt="blue butterfly" height={32} />
        <h1>Butterfly Garden Clicker</h1>
      </div>
      <div className="topbar-stats">
        {hasUpgrade(state, 'gnomeVillage') && (
          <span className="chip">{settlementTitle(state)}</span>
        )}
        <span className="chip chip-income" title="Garden income">
          {RESOURCES.crystalis.icon} {fmtRate(gardenIncome(state))}/s
        </span>
      </div>
    </header>
  );
};

/**
 * Watches a marker under the Flower Garden: once it has scrolled up out of
 * view, the garden strip takes its place under the top bar.
 */
const useScrolledPast = () => {
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      // Stuck once the marker is above the area under the top bar.
      ([entry]) =>
        setStuck(
          !entry.isIntersecting &&
            entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0) + 1
        ),
      { rootMargin: '-60px 0px 0px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { sentinel, stuck };
};

const Game = () => {
  useTextSize();
  useTheme();
  const tabs = useTabs().filter((t) => t.visible);
  const [selected, setSelected] = useState<TabId>('garden');
  const active = tabs.some((t) => t.id === selected) ? selected : 'garden';
  const { sentinel, stuck } = useScrolledPast();

  return (
    <div className="App">
      <TopBar />

      <div className="layout">
        <aside className="side">
          <ResourceBar />
          <MaterialsPanel />
        </aside>

        <main className="main">
          <OfflineBanner />
          <FlowerGarden />
          <div ref={sentinel} aria-hidden />

          <div className="sticky-head">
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
                  <span aria-hidden>{tab.icon}</span> {tab.label}
                  {tab.badge !== undefined && (
                    <span className="tab-badge">{tab.badge}</span>
                  )}
                </button>
              ))}
            </nav>
            {/* Floats under the tabs, taking no space, so nothing jumps. */}
            {stuck && (
              <div className="garden-strip-float">
                <GardenStrip />
              </div>
            )}
          </div>

          <div
            aria-labelledby={`tab-${active}`}
            className="tab-panel"
            id={`panel-${active}`}
            role="tabpanel"
          >
            {active === 'garden' && <Plots />}
            {active === 'village' && (
              <>
                <MushroomGarden />
                <div className="two-col">
                  <Gnomes />
                  <Buildings />
                </div>
              </>
            )}
            {active === 'market' && <Market />}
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
