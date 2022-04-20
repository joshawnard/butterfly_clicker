import React, { useEffect, useState } from 'react';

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
  const [CRYSTALIS, setCrystalis] = useState<Crystalis>(0);
  const [FERTILIZER, setFertilizer] = useState<Fertilizer>(0);
  const [FERTILIZER_PER_CLICK, setFertilizerPerClick] = useState<Fertilizer>(1);
  const [TICKETS_PER_CLICK, setCrystalisPerClick] = useState<CrystalisPerClick>(1);
  const [GAME_INTERVAL] = useState<number>(1000);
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

          <div>
            <h3>Inventory</h3>

            <p>
              Fennel seeds: {fennelSeeds}
            </p>
          </div>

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