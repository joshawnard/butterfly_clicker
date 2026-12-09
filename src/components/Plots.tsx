import React from 'react';

import { useGame } from '../useGame';
import { PLOT_IDS } from '../game/config';
import Plot from './Plot';

const Plots = () => {
  const { state } = useGame();
  return (
    <section className="plots" data-testid="plots">
      <h2>Butterfly Plots</h2>
      {state.dry && (
        <p className="warning" role="alert">
          💧 The plots are dry, so caterpillars have stopped growing.
        </p>
      )}
      <div className="plots-row">
        {PLOT_IDS.map((id) => (
          <Plot key={id} plot={id} />
        ))}
      </div>
    </section>
  );
};

export default Plots;
