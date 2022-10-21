import React, { useEffect, useState } from 'react';

import Inventory from './components/Inventory';
import Plots from './components/Plots';

import ResourceBar from './components/ResourceBar';
import Store from './components/Store';
import GameContext, { GameContextInterface } from './GameContext';

import butterflyImg from './images/blue-butterfly.png';

import INITIAL_INVENTORY from "./items/initialInventory";

import { InventoryInterface, UnlockInterface } from './types/sharedInterfaces';
import INITIAL_UNLOCKS from "./items/initialUnlocks";

// ********************************************************

type Crystalis = number;
type CrystalisPerClick = number;
type Fertilizer = number;

const CURRENCY_NAME = 'Crystalis';

interface Props {
  initialCrystalis?: number; // for test purposes
}

const ButterflyClicker = ({ initialCrystalis = 0 }: Props) => {
  const [GAME_INTERVAL] = useState<number>(1000);

  // UNLOCKS
  const [unlocks, setUnlocks] = useState<UnlockInterface>(INITIAL_UNLOCKS);

  // INVENTORY
  const [INVENTORY, setInventory] = useState<InventoryInterface>(INITIAL_INVENTORY);

  // RESOURCES
  const [CRYSTALIS, setCrystalis] = useState<Crystalis>(initialCrystalis);
  const [FERTILIZER, setFertilizer] = useState<Fertilizer>(0);
  const [FERTILIZER_PER_CLICK, setFertilizerPerClick] = useState<Fertilizer>(1);
  const [TICKETS_PER_CLICK, setCrystalisPerClick] = useState<CrystalisPerClick>(1);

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
      CRYSTALIS,
      CURRENCY_NAME,
      FERTILIZER,
      handleSetCrystalis,
      handleSetFertilizer,
      INVENTORY,
      setCrystalis,
      setInventory,
      setUnlocks,
      TICKETS_PER_CLICK,
      unlocks,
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

          <button
            onClick={() => setCrystalis(CRYSTALIS + 1000000)}
            type="button"
          >
            Get Crystalis!
          </button>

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