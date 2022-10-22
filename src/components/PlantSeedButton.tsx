import React, { useContext } from "react";
import { plotName } from "../types/plotName";
import GameContext from "../GameContext";

interface Props {
  plotName: plotName;
}

const PlantSeedButton = ({ plotName }: Props): JSX.Element => {
  const { INVENTORY } = useContext(GameContext);
  const plotInventory = INVENTORY[plotName];

  const handleDisabled = (): boolean => {
    return plotInventory.seeds <= 0;
  };

  return (
    <button
      disabled={handleDisabled()}
    >
      Plant {plotName} seeds
    </button>
  );
};

export default PlantSeedButton;