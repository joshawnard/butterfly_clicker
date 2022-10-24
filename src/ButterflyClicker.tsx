import React, { useEffect, useState } from 'react';

import Inventory from './components/Inventory';
import Plots from './components/Plots';

import ResourceBar from './components/ResourceBar';
import Store from './components/Store';
import GameContext, { GameContextInterface } from './GameContext';

import butterflyImg from './images/blue-butterfly.png';

import INITIAL_INVENTORY from "./items/initialInventory";
import INITIAL_UNLOCKS from "./items/initialUnlocks";

import { InventoryInterface, KaleidoscopesObjectInterface, UnlockInterface } from './types/sharedInterfaces';
import FlowerGarden from "./components/FlowerGarden";
import INITIAL_KALEIDOSCOPES from "./items/initialKaleidoscopes";

// ********************************************************

type Crystalis = number;
type CrystalisPerClick = number;
type Fertilizer = number;

const CURRENCY_NAME = 'Crystalis';

interface Props {
  initialCrystalis?: number; // for test purposes
}

// TODO: IDEAS
// Add crystalis decrement on moving butterflies to garden
// Add fertilizer requirements for planting
// Add water resource; used for planting and maintaining, plants use water over time
// add Gnome employment
// gnomes can pray for rain to gather water of make fertilizer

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

  // KALEIDOSCOPES
  const [kaleidoscopes, setKaleidoscopes] = useState<KaleidoscopesObjectInterface>(INITIAL_KALEIDOSCOPES);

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
      kaleidoscopes,
      setCrystalis,
      setCrystalisPerClick,
      setInventory,
      setKaleidoscopes,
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
          <FlowerGarden />

          <hr />

          <div
            style={{
              display: 'flex',
            }}
          >
            <div style={{ padding: '2rem', borderRight: '1px solid gray' }}>
              <ResourceBar />

              <button
              onClick={() => setCrystalis(CRYSTALIS + 1000000)}
              type="button"
            >
              Get Crystalis!
            </button>
            </div>

            <div style={{ padding: '2rem', borderRight: '1px solid gray' }}>
              <Inventory />
            </div>

            <div style={{ padding: '2rem', borderRight: '1px solid gray' }}>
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