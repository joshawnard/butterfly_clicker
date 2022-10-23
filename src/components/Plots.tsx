import React, { useState } from 'react';

import INITIAL_GAME_PLOTS from "../items/initialGamePlots";
import PlotContext, { PlotContextInterface } from "../contexts/PlotContext";

import Plot from "./Plot";

import { PlotsObjectInterface } from "../types/sharedInterfaces";

const plotsWrapperStyle = {
  alignItems: 'center',
  display: 'flex',
  justifyContent: 'space-around',
};

const Plots = () => {
  const [GAME_PLOTS, setGamePlots] = useState<PlotsObjectInterface>(INITIAL_GAME_PLOTS);

  const setPlotsContext = (): PlotContextInterface => {
    return {
      GAME_PLOTS,
      setGamePlots,
    };
  };

  return (
    <PlotContext.Provider value={setPlotsContext()}>
      <div
        className="plots"
        data-testid="plots"
      >
        <h2>
          Butterfly Plots
        </h2>

        <div style={plotsWrapperStyle}>
          {
            Object.values(GAME_PLOTS).map((plot) => {
              return (
                <Plot
                  key={plot.name}
                  plot={plot}
                />
              );
            })
          }
        </div>
      </div>
    </PlotContext.Provider>
  );
};

export default Plots;