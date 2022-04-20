import React, { useEffect, useState } from 'react';
import './App.css';

type Gold = number;
type GoldPerClick = number

function App() {
  // Handle Globals here
  // TODO: need a Provider & context
  const [GOLD, setGold] = useState<Gold>(0);
  const [GOLD_PER_CLICK, setGoldPerClick] = useState<GoldPerClick>(1);
  const [GAME_INTERVAL, setGameInterval] = useState<number>(1000)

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

        <button
            onClick={handleGoldPerClickIncrease}
          >
            Double GPC
        </button>

        <h3>
          Store
        </h3>

        {/*<button>*/}
        {/*  */}
        {/*</button>*/}
      </main>
    </div>
  );
}

export default App;
