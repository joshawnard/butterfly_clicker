import React, { useContext } from 'react';

import { PlotInterface } from "../types/sharedInterfaces";
import BuyPlotButton from "./BuyPlotButton";
import GameContext from "../GameContext";

interface Props {
  plot: PlotInterface;
}

const Plot = ({ plot }: Props): JSX.Element => {
  const { unlocks } = useContext(GameContext);
  const { name, unlocked } = plot;

  console.log(unlocks);
  console.log(name);
  console.log(unlocks[name])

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
    </div>
  );
};

export default Plot;