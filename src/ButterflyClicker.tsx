import React from 'react';

import Achievements from './components/Achievements';
import Buildings from './components/Buildings';
import FlowerGarden from './components/FlowerGarden';
import Gnomes from './components/Gnomes';
import Inventory from './components/Inventory';
import Journal, { Toast } from './components/Journal';
import MaterialsPanel from './components/MaterialsPanel';
import OfflineBanner from './components/OfflineBanner';
import Plots from './components/Plots';
import ResourceBar from './components/ResourceBar';
import Settings from './components/Settings';
import Store from './components/Store';
import { GameProvider } from './GameContext';
import { DeepPartial, GameState } from './game/state';
import butterflyImg from './images/blue-butterfly.png';

interface Props {
  /** Start from a fresh game with these overrides (tests and fixtures). */
  initialState?: DeepPartial<GameState>;
  persist?: boolean;
  autoTick?: boolean;
}

const ButterflyClicker = (props: Props) => (
  <GameProvider {...props}>
    <div className="App">
      <header className="App-header">
        <img src={butterflyImg} alt="blue butterfly" height={100} />
        <h1>Butterfly Garden Clicker</h1>
      </header>

      <main>
        <OfflineBanner />
        <FlowerGarden />

        <div className="panels">
          <ResourceBar />
          <MaterialsPanel />
          <Gnomes />
          <Buildings />
          <Inventory />
          <Store />
        </div>

        <Plots />

        <div className="panels">
          <Journal />
          <Achievements />
          <Settings />
        </div>
      </main>

      <Toast />
    </div>
  </GameProvider>
);

export default ButterflyClicker;
