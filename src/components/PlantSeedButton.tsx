import React, { useContext } from "react";
import { plotName } from "../types/plotName";
import GameContext from "../GameContext";
import PlotContext from "../contexts/PlotContext";

interface Props {
  plotName: plotName;
}

const PlantSeedButton = ({ plotName }: Props): JSX.Element => {
  const { GAME_PLOTS, setGamePlots } = useContext(PlotContext);
  const { INVENTORY, setInventory } = useContext(GameContext);
  const plotInventory = INVENTORY[plotName];

  const handleDisabled = (): boolean => {
    return plotInventory.seeds <= 0;
  };

  const handlePlantSeedClick = () => {
    const currentPlot = GAME_PLOTS[plotName];
    const plotInventory = INVENTORY[plotName];

    setGamePlots({
      ...GAME_PLOTS,
      [plotName]: {
        ...currentPlot,
        plants: currentPlot.plants + 1,
      }
    })

    setInventory({
      ...INVENTORY,
      [plotName]: {
        ...plotInventory,
        seeds: plotInventory.seeds - 1,
      }
    })
  };

  return (
    <button
      data-testid={`plant-${plotName}-seeds`}
      disabled={handleDisabled()}
      onClick={handlePlantSeedClick}
    >
      Plant {plotName} seeds
    </button>
  );
};

export default PlantSeedButton;