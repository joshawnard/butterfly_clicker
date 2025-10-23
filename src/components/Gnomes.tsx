import { useContext } from 'react';
import GameContext from '../GameContext';
import { GnomeData } from '../types/gnomes';
import { RESOURCE_TYPE } from '../types/resource';

const HIRE_GNOME_PRICE = 100;
const GNOME_HUT_PRICE = 200;

const Gnomes = () => {
  const { GNOME_DATA, RESOURCES, setResource, setGnomeData, UNLOCKS } =
    useContext(GameContext);
  const { CURRENCY } = RESOURCES;

  if (!UNLOCKS.gnome_village) {
    return null;
  }

  const { huts, unemployed, totalHired, workingFertilizer, workingWater } =
    GNOME_DATA;

  const HOUSING = huts * 3;

  const updateGnomeData = (key: keyof GnomeData, value: number) => {
    setGnomeData({ ...GNOME_DATA, [key]: value });
  };

  const handleHireGnome = () => {
    setGnomeData({
      ...GNOME_DATA,
      ...{ unemployed: unemployed + 1, totalHired: totalHired + 1 },
    });
    setResource(RESOURCE_TYPE.CURRENCY, CURRENCY - HIRE_GNOME_PRICE);
  };

  const handleBuildGnomeHut = () => {
    updateGnomeData('huts', huts + 1);
    setResource(RESOURCE_TYPE.CURRENCY, CURRENCY - GNOME_HUT_PRICE);
  };

  const isHireGnomeDisabled =
    CURRENCY < HIRE_GNOME_PRICE || totalHired >= HOUSING;

  const isBuildGnomeHutDisabled = CURRENCY < GNOME_HUT_PRICE;

  const incrementHireling = (key: keyof GnomeData) => {
    if (unemployed <= 0) return;

    const increment = GNOME_DATA[key] + 1;
    setGnomeData({
      ...GNOME_DATA,
      ...{
        [key]: increment,
        unemployed: unemployed - 1,
      },
    });
  };

  const decrementHireling = (key: keyof GnomeData) => {
    if (GNOME_DATA[key] <= 0) return;

    const decrement = GNOME_DATA[key] - 1;
    setGnomeData({
      ...GNOME_DATA,
      ...{
        [key]: decrement,
        unemployed: unemployed + 1,
      },
    });
  };

  return (
    <div style={{ padding: '2rem', borderRight: '1px solid gray' }}>
      <h3>🧙🏼‍♂️ Gnomes</h3>

      <div style={{ display: 'flex' }}>
        <button disabled={isHireGnomeDisabled} onClick={handleHireGnome}>
          Hire Gnome
        </button>
      </div>

      <div style={{ display: 'flex' }}>
        <button
          disabled={isBuildGnomeHutDisabled}
          onClick={handleBuildGnomeHut}
        >
          Build Gnome Hut
        </button>
      </div>

      <div>
        Population: {totalHired} / {HOUSING}
      </div>
      <div>Unemployed: {unemployed}</div>

      <div style={{ display: 'flex' }}>
        <button onClick={() => decrementHireling('workingFertilizer')}>
          {'<'}
        </button>
        <div>Fertilizer: {workingFertilizer}</div>
        <button onClick={() => incrementHireling('workingFertilizer')}>
          {'>'}
        </button>
      </div>

      <div style={{ display: 'flex' }}>
        <button onClick={() => decrementHireling('workingWater')}>{'<'}</button>
        <div>Water: {workingWater}</div>
        <button onClick={() => incrementHireling('workingWater')}>{'>'}</button>
      </div>
    </div>
  );
};

export default Gnomes;
