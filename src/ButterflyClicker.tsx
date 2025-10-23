import React, { useCallback, useEffect, useState } from 'react';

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
import { GnomeData } from './types/gnomes';
import INITIAL_GNOME_DATA from './items/initialGnomeData';
import {
  Currency,
  Fertilizer,
  RESOURCE_TYPE,
  Resources,
  Water,
} from './types/resource';
import { CURRENCY_NAME, INITIAL_MAX_RESOURCE } from './constants/resource';

// ********************************************************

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
  const parseGameSavedData = () => {
    const savedGame = localStorage.getItem('butterflyClickerSave');

    if (savedGame) {
      try {
        return JSON.parse(savedGame);
      } catch (e) {
        console.error('Error parsing saved game data:', e);
        return null;
      }
    }

    return null;
  };
  const savedGameData = parseGameSavedData();

  const [GAME_INTERVAL] = useState<number>(1000);
  const [SAVE_INTERVAL] = useState<number>(10000);

  // UNLOCKS
  const [UNLOCKS, setUnlocks] = useState<UnlockInterface>(
    savedGameData?.unlocks || INITIAL_UNLOCKS
  );

  // INVENTORY
  const [INVENTORY, setInventory] = useState<InventoryInterface>(
    savedGameData?.inventory || INITIAL_INVENTORY
  );

  const [RESOURCES, setResources] = useState<Resources>({
    CURRENCY: initialResources.currency || 0,
    FERTILIZER: initialResources.fertilizer || 0,
    MAX_CURRENCY: INITIAL_MAX_RESOURCE,
    MAX_FERTILIZER: INITIAL_MAX_RESOURCE,
    MAX_WATER: INITIAL_MAX_RESOURCE,
    WATER: initialResources.water || 0,
  });
  const { CURRENCY, FERTILIZER, WATER } = RESOURCES;

  const [CURRENCY_RATE, setCurrencyRate] = useState<Currency>(
    savedGameData?.currencyPerClick || 0
  );
  const [FERTILIZER_PER_CLICK, setFertilizerPerClick] = useState<Fertilizer>(
    savedGameData?.fertilizerPerClick || 1
  );
  const [WATER_PER_CLICK, setWaterPerClick] = useState<Water>(
    savedGameData?.waterPerClick || 1
  );

  // GNOMES
  const [GNOME_DATA, setGnomeData] = useState<GnomeData>(
    savedGameData?.gnomeData || INITIAL_GNOME_DATA
  );

  const [KALEIDOSCOPES, setKaleidoscopes] =
    useState<KaleidoscopesObjectInterface>(
      savedGameData?.kaleidoscopes || INITIAL_KALEIDOSCOPES
    );

  useEffect(() => {
    const interval = setInterval(() => {
      setResources({
        ...RESOURCES,
        [RESOURCE_TYPE.CURRENCY]: RESOURCES.CURRENCY + CURRENCY_RATE,
      });
    }, GAME_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, [GAME_INTERVAL, CURRENCY_RATE, RESOURCES]);

  const saveGameToLocalStorage = useCallback(() => {
    const gameData = {
      currency: CURRENCY,
      currencyPerClick: CURRENCY_RATE,
      fertilizer: FERTILIZER,
      fertilizerPerClick: FERTILIZER_PER_CLICK,
      gnomeData: GNOME_DATA,
      inventory: INVENTORY,
      kaleidoscopes: KALEIDOSCOPES,
      unlocks: UNLOCKS,
      water: WATER,
      waterPerClick: WATER_PER_CLICK,
    };
    localStorage.setItem('butterflyClickerSave', JSON.stringify(gameData));
    console.log('Game saved to local storage');
  }, [
    CURRENCY,
    CURRENCY_RATE,
    FERTILIZER,
    FERTILIZER_PER_CLICK,
    GNOME_DATA,
    INVENTORY,
    KALEIDOSCOPES,
    UNLOCKS,
    WATER,
    WATER_PER_CLICK,
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      saveGameToLocalStorage();
    }, SAVE_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, [SAVE_INTERVAL, saveGameToLocalStorage]);

  const handleSetResource = (key: keyof Resources, value: number) => {
    setResources({ ...RESOURCES, [key]: value });
  };

  const handleSetUnlocks = (unlock: string) => {
    setUnlocks({ ...UNLOCKS, [unlock]: true });
  };

  const handleSetCurrencyPerClick = (value: number) => {
    setCurrencyRate(value);
  };

  const handleSetFertilizerPerClick = (value: number) => {
    setFertilizerPerClick(value);
  };

  const handleSetWaterPerClick = (value: number) => {
    setWaterPerClick(value);
  };

  const handleSetInventory = (newInventory: InventoryInterface) => {
    setInventory(newInventory);
  };

  const handleSetKaleidoscopes = (
    newKaleidoscopes: KaleidoscopesObjectInterface
  ) => {
    setKaleidoscopes(newKaleidoscopes);
  };

  const handleSetGnomeData = (data: GnomeData) => {
    setGnomeData(data);
  };

  const setGameContext = (): GameContextInterface => {
    return {
      CURRENCY_NAME,
      CURRENCY_RATE,
      FERTILIZER_PER_CLICK,
      GNOME_DATA,
      INVENTORY,
      KALEIDOSCOPES,
      RESOURCES,
      UNLOCKS,
      WATER_PER_CLICK,
      setCurrencyRate: handleSetCurrencyPerClick,
      setFertilizerPerClick: handleSetFertilizerPerClick,
      setGnomeData: handleSetGnomeData,
      setInventory: handleSetInventory,
      setKaleidoscopes: handleSetKaleidoscopes,
      setResource: handleSetResource,
      setUnlocks: handleSetUnlocks,
      setWaterPerClick: handleSetWaterPerClick,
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
                onClick={() =>
                  handleSetResource(RESOURCE_TYPE.CURRENCY, CURRENCY + 10000)
                }
                type="button"
              >
                Get {CURRENCY_NAME}!
              </button>

              <button
                onClick={() =>
                  handleSetResource(
                    RESOURCE_TYPE.FERTILIZER,
                    FERTILIZER + 10000
                  )
                }
                type="button"
              >
                Get Fertilizer!
              </button>

              <button
                onClick={() =>
                  handleSetResource(RESOURCE_TYPE.WATER, WATER + 10000)
                }
                type="button"
              >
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

        <button onClick={saveGameToLocalStorage}>Save Game</button>
      </div>
    </GameContext.Provider>
  );
};

export default ButterflyClicker;
