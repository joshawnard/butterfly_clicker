import React from 'react';
import Plot from "./Plot";

import { PlotInterface } from "../types/sharedInterfaces";

const GAME_PLOTS: PlotInterface[] = [
  {
    name: 'cabbage',
    locked: true,
    price: 30,
  },
]

// PLOTS PROVIDER
const Plots = () => {
  return (
    <div
      className="plots"
      data-testid="plots"
    >
      {
        GAME_PLOTS.map((plot) => {
          return <Plot plot={plot} />;
        })
      }
    </div>
  );
};

export default Plots;