import React, { useEffect, useState } from 'react';
import './App.css';

type Gold = number;
type GoldPerClick = number;

interface Inventory {
  fennelSeeds: number;
}

const initialInventory = {
  fennelSeeds: 0,
};

const FENNEL_PRICE = 9;

function App() {
  // Handle Globals here
  // TODO: need a Provider & context
  const [GOLD, setGold] = useState<Gold>(0);
  const [GOLD_PER_CLICK, setGoldPerClick] = useState<GoldPerClick>(1);
  const [GAME_INTERVAL, setGameInterval] = useState<number>(1000);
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
    if (GOLD - price <= 0) {
      throw Error('Not enough gold');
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
        <h1>
          Butterfly Garden Clicker
        </h1>

        {/*<h2>*/}
        {/*  Raise Butterflies! Grow your garden and attract different species.*/}
        {/*</h2>*/}
      </header>

      <main>
        <p>
          Gold: {GOLD}
        </p>

        <p>
          Gold per click: {GOLD_PER_CLICK}
        </p>

        <button
          onClick={handleSetGold}
        >
          CLICK ME
        </button>

        <div>
          Inventory:

          <p>
            Fennel seeds: {fennelSeeds}
          </p>
        </div>

        <button
            onClick={handleGoldPerClickIncrease}
          >
            Double GPC
        </button>

        <h3>
          Store
        </h3>

        <h4>Fennel seeds (1)</h4>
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
