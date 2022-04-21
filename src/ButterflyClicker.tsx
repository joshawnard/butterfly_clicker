import React, { useEffect, useState } from 'react';
import Inventory from './components/Inventory';
import Plots from './components/Plots';

import ResourceBar from './components/ResourceBar';
import Store from './components/Store';
import GameContext, { GameContextInterface } from './GameContext';

import butterflyImg from './images/blue-butterfly.png';

import { InventoryInterface } from './types/sharedInterfaces';

// ********************************************************

type Crystalis = number;
type CrystalisPerClick = number;
type Fertilizer = number;

const INITIAL_INVENTORY: InventoryInterface = {
  cabbageSeeds: 0,
  fennelSeeds: 0,
};

const CURRENCY_NAME = 'Crystalis';

const ButterflyClicker = () => {
  const [GAME_INTERVAL] = useState<number>(1000);

  // INVENTORY
  const [INVENTORY, setInventory] = useState<InventoryInterface>(INITIAL_INVENTORY);

  // RESOURCES
  const [CRYSTALIS, setCrystalis] = useState<Crystalis>(0);
  const [FERTILIZER, setFertilizer] = useState<Fertilizer>(0);
  const [FERTILIZER_PER_CLICK, setFertilizerPerClick] = useState<Fertilizer>(1);
  const [TICKETS_PER_CLICK, setCrystalisPerClick] = useState<CrystalisPerClick>(1);

  // PLOTS
  const [CABBAGE_WHITE_PLOT_UNLOCKED, setCabbageWhitePlotUnlocked] = useState<boolean>(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setCrystalis(CRYSTALIS + TICKETS_PER_CLICK);
    }, GAME_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, [
    GAME_INTERVAL,
    CRYSTALIS,
    TICKETS_PER_CLICK,
  ])

  const handleSetCrystalis = () => {
    setCrystalis(CRYSTALIS + TICKETS_PER_CLICK);
  };

  const handleSetFertilizer = () => {
    setFertilizer(FERTILIZER + FERTILIZER_PER_CLICK);
  };

  const setGameContext = (): GameContextInterface => {
    return {
      CABBAGE_WHITE_PLOT_UNLOCKED,
      CRYSTALIS,
      CURRENCY_NAME,
      FERTILIZER,
      handleSetCrystalis,
      handleSetFertilizer,
      INVENTORY,
      setCrystalis,
      setInventory,
      TICKETS_PER_CLICK,
    };
  };

  return (
    <GameContext.Provider value={setGameContext()}>
      <div className="App">
        <header className="App-header">
          <img
            src={butterflyImg}
            alt="blue butterfly"
            height={100}
          />

          <h1>
            Butterfly Garden Clicker
          </h1>
        </header>

        <main>
          <ResourceBar />
          <hr />

          <div>
            <div style={{ width: '50%', float: 'left' }}>
              <Inventory />
            </div>

            <div style={{ width: '50%', float: 'left' }}>
              <Store />
            </div>
          </div>
          <div style={{ clear: 'left' }} />

          <hr />

          <Plots />
        </main>
      </div>
    </GameContext.Provider>
  );
};

export default ButterflyClicker;