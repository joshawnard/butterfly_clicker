import React, { useContext } from 'react';

import { PlotInterface } from "../types/sharedInterfaces";
import BuyPlotButton from "./BuyPlotButton";
import GameContext from "../GameContext";
import PlantSeedButton from "./PlantSeedButton";

interface Props {
  plot: PlotInterface;
}

const Plot = ({ plot }: Props): JSX.Element => {
  const { unlocks } = useContext(GameContext);
  const { name } = plot;

  if (!unlocks[name]) {
    return (
      <div data-testid={`plot-unlock-${name}`}>
        <h3>{name}</h3>

        <BuyPlotButton plot={plot} />
      </div>
    );
  }

  return (
    <div data-testid={`unlocked-plot-section-${name}`}>
      <h3>{name}</h3>

      <PlantSeedButton plotName={name} />

      <h4>{name} plants: </h4>
    </div>
  );
};

export default Plot;