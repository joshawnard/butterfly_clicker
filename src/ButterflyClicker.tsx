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
  PlotsObjectInterface,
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
import {
  CURRENCY_NAME,
  INITIAL_FERTILIZER_MULTIPLIER,
  INITIAL_MAX_RESOURCE,
  INITIAL_WATER_MULTIPLIER,
} from './constants/resource';
import INITIAL_GAME_PLOTS from './items/initialGamePlots';
import PlotContext, { PlotContextInterface } from './contexts/PlotContext';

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

  // RESOURCES
  const [RESOURCES, setResources] = useState<Resources>({
    [RESOURCE_TYPE.CURRENCY]:
      savedGameData?.currency || initialResources.currency || 0,
    [RESOURCE_TYPE.FERTILIZER]:
      savedGameData?.fertilizer || initialResources.fertilizer || 0,
    [RESOURCE_TYPE.MAX_CURRENCY]:
      savedGameData?.maxCurrency || INITIAL_MAX_RESOURCE,
    [RESOURCE_TYPE.MAX_FERTILIZER]:
      savedGameData?.maxFertilizer || INITIAL_MAX_RESOURCE,
    [RESOURCE_TYPE.MAX_WATER]: savedGameData?.maxWater || INITIAL_MAX_RESOURCE,
    [RESOURCE_TYPE.WATER]: savedGameData?.water || initialResources.water || 0,
  });
  const {
    CURRENCY,
    FERTILIZER,
    MAX_CURRENCY,
    MAX_FERTILIZER,
    MAX_WATER,
    WATER,
  } = RESOURCES;

  const [RESOURCE_RATES, setResourceRates] = useState<ResourceRates>({
    [RESOURCE_RATE_TYPE.CURRENCY_RATE]: savedGameData?.currencyRate || 0,
    [RESOURCE_RATE_TYPE.FERTILIZER_RATE]: savedGameData?.fertilizerRate || 0,
    [RESOURCE_RATE_TYPE.FERTILIZER_MULTIPLIER]:
      savedGameData?.fertilizerMultiplier || INITIAL_FERTILIZER_MULTIPLIER,
    [RESOURCE_RATE_TYPE.WATER_RATE]: savedGameData?.waterRate || 0,
    [RESOURCE_RATE_TYPE.WATER_MULTIPLIER]:
      savedGameData?.waterMultiplier || INITIAL_WATER_MULTIPLIER,
  });
  const {
    CURRENCY_RATE,
    FERTILIZER_MULTIPLIER,
    FERTILIZER_RATE,
    WATER_MULTIPLIER,
    WATER_RATE,
  } = RESOURCE_RATES;

  // GNOMES
  const [GNOME_DATA, setGnomeData] = useState<GnomeData>(
    savedGameData?.gnomeData || INITIAL_GNOME_DATA
  );

  const [KALEIDOSCOPES, setKaleidoscopes] =
    useState<KaleidoscopesObjectInterface>(
      savedGameData?.kaleidoscopes || INITIAL_KALEIDOSCOPES
    );

  // PLOTS
  const [GAME_PLOTS, setGamePlots] = useState<PlotsObjectInterface>(
    savedGameData?.plots || INITIAL_GAME_PLOTS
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

  useEffect(() => {
    setResourceRates({
      ...RESOURCE_RATES,
      [RESOURCE_RATE_TYPE.FERTILIZER_RATE]: Number(
        (GNOME_DATA.workingFertilizer * FERTILIZER_MULTIPLIER).toFixed(2)
      ),
    });
    // Don't include RESOURCE_RATES in deps to avoid infinite loop
    // [NOTE]: May have to refactor these into a single state variable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [FERTILIZER_MULTIPLIER, GNOME_DATA.workingFertilizer]);

  useEffect(() => {
    setResourceRates({
      ...RESOURCE_RATES,
      [RESOURCE_RATE_TYPE.WATER_RATE]: Number(
        (GNOME_DATA.workingWater * WATER_MULTIPLIER).toFixed(2)
      ),
    });
    // Don't include RESOURCE_RATES in deps to avoid infinite loop
    // [NOTE]: May have to refactor these into a single state variable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [WATER_MULTIPLIER, GNOME_DATA.workingWater]);

  const saveGameToLocalStorage = useCallback(() => {
    const gameData = {
      currency: CURRENCY,
      currencyRate: CURRENCY_RATE,
      fertilizer: FERTILIZER,
      fertilizerRate: FERTILIZER_RATE,
      fertilizerMultiplier: FERTILIZER_MULTIPLIER,
      plots: GAME_PLOTS,
      gnomeData: GNOME_DATA,
      inventory: INVENTORY,
      kaleidoscopes: KALEIDOSCOPES,
      maxCurrency: MAX_CURRENCY,
      maxFertilizer: MAX_FERTILIZER,
      maxWater: MAX_WATER,
      unlocks: UNLOCKS,
      water: WATER,
      waterMultiplier: WATER_MULTIPLIER,
      waterRate: WATER_RATE,
    };
    localStorage.setItem('butterflyClickerSave', JSON.stringify(gameData));
    console.log('Game saved to local storage');
  }, [
    CURRENCY,
    CURRENCY_RATE,
    FERTILIZER,
    FERTILIZER_MULTIPLIER,
    FERTILIZER_RATE,
    GAME_PLOTS,
    GNOME_DATA,
    INVENTORY,
    KALEIDOSCOPES,
    MAX_CURRENCY,
    MAX_FERTILIZER,
    MAX_WATER,
    UNLOCKS,
    WATER,
    WATER_MULTIPLIER,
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

  const setPlotsContext = (): PlotContextInterface => {
    return {
      GAME_PLOTS,
      setGamePlots,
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

          <PlotContext.Provider value={setPlotsContext()}>
            <Plots />
          </PlotContext.Provider>
        </main>

        <button onClick={saveGameToLocalStorage}>Save Game</button>
      </div>
    </GameContext.Provider>
  );
};

export default ButterflyClicker;
