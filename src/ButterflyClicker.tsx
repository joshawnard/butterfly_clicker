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

type Currency = number;
type CurrencyPerClick = number;
type Fertilizer = number;

const CURRENCY_NAME = 'Crystalis';

interface Props {
  initialCurrency?: number; // for test purposes
  initialFertilizer?: number; // for test purposes
}

// TODO: IDEAS
// Add crystalis decrement on moving butterflies to garden
// Add fertilizer requirements for planting
// Add water resource; used for planting and maintaining, plants use water over time
// add Gnome employment
// gnomes can pray for rain to gather water of make fertilizer
// amount of kaleidoscopes in garden generates a special currency for more upgrades

const ButterflyClicker = ({ initialCurrency = 0, initialFertilizer = 0 }: Props) => {
  const [GAME_INTERVAL] = useState<number>(1000);

  // UNLOCKS
  const [unlocks, setUnlocks] = useState<UnlockInterface>(INITIAL_UNLOCKS);

  // INVENTORY
  const [INVENTORY, setInventory] = useState<InventoryInterface>(INITIAL_INVENTORY);

  // RESOURCES
  const [CURRENCY, setCurrency] = useState<Currency>(initialCurrency);
  const [FERTILIZER, setFertilizer] = useState<Fertilizer>(initialFertilizer);
  const [FERTILIZER_PER_CLICK, setFertilizerPerClick] = useState<Fertilizer>(1);
  const [CURRENCY_PER_CLICK, setCurrencyPerClick] = useState<CurrencyPerClick>(1);

  // KALEIDOSCOPES
  const [kaleidoscopes, setKaleidoscopes] = useState<KaleidoscopesObjectInterface>(INITIAL_KALEIDOSCOPES);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrency(CURRENCY + CURRENCY_PER_CLICK);
    }, GAME_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, [
    GAME_INTERVAL,
    CURRENCY,
    CURRENCY_PER_CLICK,
  ])

  const handleSetCurrency = () => {
    setCurrency(CURRENCY + CURRENCY_PER_CLICK);
  };

  const handleSetFertilizer = () => {
    setFertilizer(FERTILIZER + FERTILIZER_PER_CLICK);
  };

  const setGameContext = (): GameContextInterface => {
    return {
      CURRENCY,
      CURRENCY_NAME,
      FERTILIZER,
      handleSetCurrency,
      handleSetFertilizer,
      INVENTORY,
      kaleidoscopes,
      setCurrency,
      setCurrencyPerClick,
      setFertilizerPerClick,
      setFertilizer,
      setInventory,
      setKaleidoscopes,
      setUnlocks,
      CURRENCY_PER_CLICK,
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
                onClick={() => setCurrency(CURRENCY + 1000)}
                type="button"
              >
                Get {CURRENCY_NAME}!
              </button>

              <button
                onClick={() => setFertilizer(FERTILIZER + 100)}
                type="button"
              >
                Get Fertilizer!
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