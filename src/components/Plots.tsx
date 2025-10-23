import React, { useContext } from 'react';

import PlotContext from '../contexts/PlotContext';

import Plot from './Plot';

const plotsWrapperStyle = {
  alignItems: 'center',
  display: 'flex',
  justifyContent: 'space-around',
};

const Plots = () => {
  const { GAME_PLOTS } = useContext(PlotContext);

  return (
    <div className="plots" data-testid="plots">
      <h2>Butterfly Plots</h2>

      <div style={plotsWrapperStyle}>
        {Object.values(GAME_PLOTS).map((plot) => {
          return <Plot key={plot.name} plot={plot} />;
        })}
      </div>
    </div>
  );
};

export default Plots;
