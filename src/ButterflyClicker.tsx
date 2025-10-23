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
  RESOURCE_RATE_TYPE,
  RESOURCE_TYPE,
  ResourceRates,
  Resources,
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
    [RESOURCE_TYPE.CURRENCY]: initialResources.currency || 0,
    [RESOURCE_TYPE.FERTILIZER]: initialResources.fertilizer || 0,
    [RESOURCE_TYPE.MAX_CURRENCY]: INITIAL_MAX_RESOURCE,
    [RESOURCE_TYPE.MAX_FERTILIZER]: INITIAL_MAX_RESOURCE,
    [RESOURCE_TYPE.MAX_WATER]: INITIAL_MAX_RESOURCE,
    [RESOURCE_TYPE.WATER]: initialResources.water || 0,
  });
  const { CURRENCY, FERTILIZER, WATER } = RESOURCES;

  const [RESOURCE_RATES, setResourceRates] = useState<ResourceRates>({
    [RESOURCE_RATE_TYPE.CURRENCY_RATE]: savedGameData?.currencyPerClick || 0,
    [RESOURCE_RATE_TYPE.FERTILIZER_RATE]:
      savedGameData?.fertilizerPerClick || 0,
    [RESOURCE_RATE_TYPE.WATER_RATE]: savedGameData?.waterPerClick || 0,
  });
  const { CURRENCY_RATE, FERTILIZER_RATE, WATER_RATE } = RESOURCE_RATES;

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
        [RESOURCE_TYPE.CURRENCY]:
          RESOURCES.CURRENCY + RESOURCE_RATES.CURRENCY_RATE,
        [RESOURCE_TYPE.FERTILIZER]:
          RESOURCES.FERTILIZER + RESOURCE_RATES.FERTILIZER_RATE,
        [RESOURCE_TYPE.WATER]: RESOURCES.WATER + RESOURCE_RATES.WATER_RATE,
      });
    }, GAME_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, [
    GAME_INTERVAL,
    CURRENCY_RATE,
    RESOURCES,
    RESOURCE_RATES.CURRENCY_RATE,
    RESOURCE_RATES.FERTILIZER_RATE,
    RESOURCE_RATES.WATER_RATE,
  ]);

  const saveGameToLocalStorage = useCallback(() => {
    const gameData = {
      currency: CURRENCY,
      currencyRate: CURRENCY_RATE,
      fertilizer: FERTILIZER,
      fertilizerRate: FERTILIZER_RATE,
      gnomeData: GNOME_DATA,
      inventory: INVENTORY,
      kaleidoscopes: KALEIDOSCOPES,
      unlocks: UNLOCKS,
      water: WATER,
      waterRate: WATER_RATE,
    };
    localStorage.setItem('butterflyClickerSave', JSON.stringify(gameData));
    console.log('Game saved to local storage');
  }, [
    CURRENCY,
    CURRENCY_RATE,
    FERTILIZER,
    FERTILIZER_RATE,
    GNOME_DATA,
    INVENTORY,
    KALEIDOSCOPES,
    UNLOCKS,
    WATER,
    WATER_RATE,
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

  const handleSetResourceRate = (key: keyof ResourceRates, value: number) => {
    setResourceRates({ ...RESOURCE_RATES, [key]: value });
  };

  const handleSetUnlocks = (unlock: string) => {
    setUnlocks({ ...UNLOCKS, [unlock]: true });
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
      GNOME_DATA,
      INVENTORY,
      KALEIDOSCOPES,
      RESOURCES,
      RESOURCE_RATES,
      UNLOCKS,
      setGnomeData: handleSetGnomeData,
      setInventory: handleSetInventory,
      setKaleidoscopes: handleSetKaleidoscopes,
      setResource: handleSetResource,
      setResourceRate: handleSetResourceRate,
      setUnlocks: handleSetUnlocks,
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
