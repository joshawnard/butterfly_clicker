import React, { useContext } from 'react';
import { plotName } from '../types/plotName';
import GameContext from '../GameContext';
import PlotContext from '../contexts/PlotContext';

interface Props {
  plotName: plotName;
}

const PlantSeedButton = ({ plotName }: Props): JSX.Element => {
  const { GAME_PLOTS, setGamePlots } = useContext(PlotContext);
  const { FERTILIZER, INVENTORY, setFertilizer, setInventory } =
    useContext(GameContext);
  const plotInventory = INVENTORY[plotName];

  const plot = GAME_PLOTS[plotName];

  const requiredFertilizer = Math.floor(((plot.plants + 1) * plot.price) / 2);
  const fertilizerRequirementsMet = FERTILIZER >= requiredFertilizer;

  const handleDisabled = (): boolean => {
    return plotInventory.seeds <= 0 || !fertilizerRequirementsMet;
  };

  const handlePlantSeedClick = () => {
    const currentPlot = GAME_PLOTS[plotName];
    const plotInventory = INVENTORY[plotName];

    setFertilizer(FERTILIZER - requiredFertilizer);

    setGamePlots({
      ...GAME_PLOTS,
      [plotName]: {
        ...currentPlot,
        plants: currentPlot.plants + 1,
      },
    });

    setInventory({
      ...INVENTORY,
      [plotName]: {
        ...plotInventory,
        seeds: plotInventory.seeds - 1,
      },
    });
  };

  return (
    <button
      data-testid={`plant-${plotName}-seeds`}
      disabled={handleDisabled()}
      onClick={handlePlantSeedClick}
    >
      Plant {plotName} seeds
      {fertilizerRequirementsMet
        ? ` (Costs ${requiredFertilizer} fertilizer)`
        : ` (Need ${requiredFertilizer} fertilizer)`}
    </button>
  );
};

export default PlantSeedButton;
