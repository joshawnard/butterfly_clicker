import React, { useContext } from 'react';

import { PlotInterface } from "../types/sharedInterfaces";
import BuyPlotButton from "./BuyPlotButton";
import GameContext from "../GameContext";
import PlantSeedButton from "./PlantSeedButton";
import PlotContext from "../contexts/PlotContext";

interface Props {
  plot: PlotInterface;
}

const Plot = ({ plot }: Props): JSX.Element => {
  const { unlocks } = useContext(GameContext);
  const { GAME_PLOTS } = useContext(PlotContext)
  const { name } = plot;
  const { plants } = GAME_PLOTS[name];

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

      <h4>{name} plants: {plants}</h4>
    </div>
  );
};

export default Plot;