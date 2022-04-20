import React, { useEffect, useState } from 'react';
import Inventory from './components/Inventory';
import Plots from './components/Plots';

import ResourceBar from './components/ResourceBar';
import GameContext, { GameContextInterface } from './GameContext';

import butterflyImg from './images/blue-butterfly.png';

type Crystalis = number;
type CrystalisPerClick = number;
type Fertilizer = number;

interface Inventory {
  fennelSeeds: number;
}

const initialInventory: Inventory = {
  fennelSeeds: 0,
};

const CURRENCY_NAME = 'Crystalis';
const FENNEL_PRICE = 9;

const ButterflyClicker = () => {
  const [GAME_INTERVAL] = useState<number>(1000);

  // RESOURCES
  const [CRYSTALIS, setCrystalis] = useState<Crystalis>(0);
  const [FERTILIZER, setFertilizer] = useState<Fertilizer>(0);
  const [FERTILIZER_PER_CLICK, setFertilizerPerClick] = useState<Fertilizer>(1);
  const [TICKETS_PER_CLICK, setCrystalisPerClick] = useState<CrystalisPerClick>(1);

  // PLOTS
  const [CABBAGE_WHITE_PLOT_UNLOCKED, setCabbageWhitePlotUnlocked] = useState<boolean>(false);

  // INVENTORY
  const [INVENTORY, setInventory] = useState<Inventory>(initialInventory);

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

  const handleBuy = ({ price, name }: { price: number; name: string; }) => {
    if (CRYSTALIS - price < 0) {
      // TODO: implement toast notification
      throw Error(`Not enough ${CURRENCY_NAME}`);
    } else {
      setCrystalis(CRYSTALIS - price);
      setInventory({
        ...INVENTORY,
        fennelSeeds: INVENTORY.fennelSeeds + 1,
      });
    }
  };

  const { fennelSeeds } = INVENTORY;

  const setGameContext = (): GameContextInterface => {
    return {
      CABBAGE_WHITE_PLOT_UNLOCKED,
      CRYSTALIS,
      CURRENCY_NAME,
      FERTILIZER,
      handleSetCrystalis,
      handleSetFertilizer,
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
          <Plots />
          <hr />
          <Inventory />
          <hr />

          <h3>Store</h3>
          <h4>Fennel seeds ({FENNEL_PRICE} {CURRENCY_NAME})</h4>
          <button
            onClick={() => {
              handleBuy({
                name: 'fennel',
                price: FENNEL_PRICE,
              });
            }}
          >
            Buy Fennel seeds
          </button>
        </main>
      </div>
    </GameContext.Provider>
  );
};

export default ButterflyClicker;