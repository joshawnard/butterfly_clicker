import React from 'react';

import { PlotInterface } from "../types/sharedInterfaces";
import BuyPlotButton from "./BuyPlotButton";

interface Props {
  plot: PlotInterface;
}

const Plot = ({ plot }: Props): JSX.Element => {
  const { name, unlocked } = plot;

  if (!unlocked) {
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