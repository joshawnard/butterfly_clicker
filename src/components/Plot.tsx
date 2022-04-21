import React from 'react';

import { PlotInterface } from "../types/sharedInterfaces";
import BuyPlotButton from "./BuyPlotButton";

interface Props {
  plot: PlotInterface;
}

const Plot = ({ plot }: Props): JSX.Element => {
  const { locked, name, price } = plot;

  const handleUnlockPlot = () => {

  };

  // TODO: Add another condition that only shows if the previous
  // position plot is unlocked
  if (locked) {
    return (
      <div data-testid={`plot-unlock-${name}`}>
        <h3>{name}</h3>

        <BuyPlotButton
          name={name}
          price={price}
        />
      </div>
    );
  }

  return (
    <div data-testid={`plot-${name}`}>
      {name}
    </div>
  );
};

export default Plot;