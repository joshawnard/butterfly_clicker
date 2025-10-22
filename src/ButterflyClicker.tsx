import React, { useEffect, useState } from 'react';

import Inventory from './components/Inventory';
import Plots from './components/Plots';

import ResourceBar from './components/ResourceBar';
import Store from './components/Store';
import GameContext, { GameContextInterface } from './GameContext';

import butterflyImg from './images/blue-butterfly.png';

import INITIAL_INVENTORY from './items/initialInventory';
import INITIAL_UNLOCKS from './items/initialUnlocks';

import {
  InventoryInterface,
  KaleidoscopesObjectInterface,
  UnlockInterface,
} from './types/sharedInterfaces';
import FlowerGarden from './components/FlowerGarden';
import INITIAL_KALEIDOSCOPES from './items/initialKaleidoscopes';
import Gnomes from './components/Gnomes';

// ********************************************************

export type Currency = number;
export type Fertilizer = number;
export type Water = number;

const CURRENCY_NAME = 'Crystalis';

interface Props {
  initialResources?: {
    currency?: number;
    fertilizer?: number;
    water?: number;
  };
}

// TODO: IDEAS
// Add water resource; used for planting and maintaining, plants use water over time
// add Gnome employment
// gnomes can pray for rain to gather water of make fertilizer
// amount of kaleidoscopes in garden generates a special currency for more upgrades

const ButterflyClicker = ({
  initialResources = {
    currency: Number(localStorage.getItem('currency')) || 0,
    fertilizer: Number(localStorage.getItem('fertilizer')) || 0,
    water: Number(localStorage.getItem('water')) || 0,
  },
}: Props) => {
  const [GAME_INTERVAL] = useState<number>(1000);

  // UNLOCKS
  const [UNLOCKS, setUnlocks] = useState<UnlockInterface>(
    JSON.parse(localStorage.getItem('unlocks') || 'null') || INITIAL_UNLOCKS
  );

  // INVENTORY
  const [INVENTORY, setInventory] = useState<InventoryInterface>(
    JSON.parse(localStorage.getItem('inventory') || 'null') || INITIAL_INVENTORY
  );

  // RESOURCES
  const [CURRENCY, setCurrency] = useState<Currency>(
    initialResources.currency || 0
  );
  const [CURRENCY_PER_CLICK, setCurrencyPerClick] = useState<Currency>(0);
  const [FERTILIZER, setFertilizer] = useState<Fertilizer>(
    initialResources.fertilizer || 0
  );
  const [FERTILIZER_PER_CLICK, setFertilizerPerClick] = useState<Fertilizer>(1);
  const [WATER, setWater] = useState<Water>(initialResources.water || 0);
  const [WATER_PER_CLICK, setWaterPerClick] = useState<Water>(1);

  const [KALEIDOSCOPES, setKaleidoscopes] =
    useState<KaleidoscopesObjectInterface>(
      JSON.parse(localStorage.getItem('kaleidoscopes') || 'null') ||
        INITIAL_KALEIDOSCOPES
    );

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrency(CURRENCY + CURRENCY_PER_CLICK);
    }, GAME_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, [GAME_INTERVAL, CURRENCY, CURRENCY_PER_CLICK]);

  const handleSetCurrency = (value: number) => {
    setCurrency(value);
    localStorage.setItem('currency', String(value));
  };

  const handleSetFertilizer = (value: number) => {
    setFertilizer(value);
    localStorage.setItem('fertilizer', String(value));
  };

  const handleSetWater = (value: number) => {
    setWater(value);
    localStorage.setItem('water', String(value));
  };

  const handleSetUnlocks = (unlock: string) => {
    const newUnlocks = { ...UNLOCKS, [unlock]: true };
    setUnlocks(newUnlocks);
    localStorage.setItem('unlocks', JSON.stringify(newUnlocks));
  };

  const handleSetCurrencyPerClick = (value: number) => {
    const newCurrencyPerClick = CURRENCY_PER_CLICK + value;
    setCurrencyPerClick(newCurrencyPerClick);
    localStorage.setItem('currencyPerClick', String(newCurrencyPerClick));
  };

  const handleSetFertilizerPerClick = (value: number) => {
    const newFertilizerPerClick = FERTILIZER_PER_CLICK + value;
    setFertilizerPerClick(newFertilizerPerClick);
    localStorage.setItem('fertilizerPerClick', String(newFertilizerPerClick));
  };

  const handleSetWaterPerClick = (value: number) => {
    const newWaterPerClick = WATER_PER_CLICK + value;
    setWaterPerClick(newWaterPerClick);
    localStorage.setItem('waterPerClick', String(newWaterPerClick));
  };

  const handleSetInventory = (newInventory: InventoryInterface) => {
    setInventory(newInventory);
    localStorage.setItem('inventory', JSON.stringify(newInventory));
  };

  const handleSetKaleidoscopes = (
    newKaleidoscopes: KaleidoscopesObjectInterface
  ) => {
    setKaleidoscopes(newKaleidoscopes);
    localStorage.setItem('kaleidoscopes', JSON.stringify(newKaleidoscopes));
  };

  // const saveGameToLocalStorage = () => {
  //   localStorage.setItem('currency', String(CURRENCY));
  //   localStorage.setItem('fertilizer', String(FERTILIZER));
  //   localStorage.setItem('water', String(WATER));
  //   localStorage.setItem('unlocks', JSON.stringify(UNLOCKS));
  //   localStorage.setItem('inventory', JSON.stringify(INVENTORY));
  //   localStorage.setItem('kaleidoscopes', JSON.stringify(KALEIDOSCOPES));
  // };

  const setGameContext = (): GameContextInterface => {
    return {
      CURRENCY,
      CURRENCY_NAME,
      CURRENCY_PER_CLICK,
      FERTILIZER,
      FERTILIZER_PER_CLICK,
      INVENTORY,
      KALEIDOSCOPES,
      setCurrency: handleSetCurrency,
      setCurrencyPerClick: handleSetCurrencyPerClick,
      setFertilizer: handleSetFertilizer,
      setFertilizerPerClick: handleSetFertilizerPerClick,
      setWater: handleSetWater,
      setWaterPerClick: handleSetWaterPerClick,
      setInventory: handleSetInventory,
      setKaleidoscopes: handleSetKaleidoscopes,
      setUnlocks: handleSetUnlocks,
      UNLOCKS,
      WATER,
      WATER_PER_CLICK,
    };
  };

  return (
    <GameContext.Provider value={setGameContext()}>
      <div className="App">
        <header className="App-header">
          <img src={butterflyImg} alt="blue butterfly" height={100} />

          <h1>Butterfly Garden Clicker</h1>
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

              <button onClick={() => setWater(WATER + 100)} type="button">
                Get Water!
              </button>
            </div>

            <Gnomes />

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
