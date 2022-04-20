import React, { useEffect, useState } from 'react';
import './App.css';

import butterflyImg from './images/blue-butterfly.png';

// type Karma = number;
type Gold = number;
type GoldPerClick = number;

interface Inventory {
  fennelSeeds: number;
}

const initialInventory = {
  fennelSeeds: 0,
};

const CURRENCY_NAME = 'monies';
const FENNEL_PRICE = 9;

function App() {
  // Handle Globals here
  // TODO: need a Provider & context
  // const [KARMA, setKarma] = useState<Karma>(0);
  const [GOLD, setGold] = useState<Gold>(0);
  const [GOLD_PER_CLICK, setGoldPerClick] = useState<GoldPerClick>(1);
  const [GAME_INTERVAL] = useState<number>(1000);
  const [INVENTORY, setInventory] = useState<Inventory>(initialInventory);

  useEffect(() => {
    const interval = setInterval(() => {
      setGold(GOLD + GOLD_PER_CLICK);
    }, GAME_INTERVAL);

    return () => {
    // Clean up the interval
      clearInterval(interval);
    };
  }, [
    GAME_INTERVAL,
    GOLD,
    GOLD_PER_CLICK,
  ])

  const handleSetGold = () => {
    setGold(GOLD + GOLD_PER_CLICK);
  };

  const handleGoldPerClickIncrease = () => {
    setGoldPerClick(GOLD_PER_CLICK + GOLD_PER_CLICK)
  };

  const handleBuy = ({ price, name }: { price: number; name: string; }) => {
    if (GOLD - price < 0) {
      throw Error(`Not enough ${CURRENCY_NAME}`);
    } else {
      setGold(GOLD - price);
      setInventory({
        ...INVENTORY,
        fennelSeeds: INVENTORY.fennelSeeds + 1,
      });
    }
  };

  const { fennelSeeds } = INVENTORY;

  return (
    <div className="App">
      <header className="App-header">
        <img src={butterflyImg} alt="blue butterfly" />

        <h1>
          Butterfly Garden Clicker
        </h1>
      </header>

      <main>
        <p>
          {CURRENCY_NAME}: {GOLD}
        </p>

        <p>
          {CURRENCY_NAME} per click: {GOLD_PER_CLICK}
        </p>

        <button
          onClick={handleSetGold}
        >
          CLICK ME
        </button>

        <button
            onClick={handleGoldPerClickIncrease}
          >
            Double GPC
        </button>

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
  );
}

export default App;
