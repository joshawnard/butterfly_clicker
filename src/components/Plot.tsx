import React, { MutableRefObject, useCallback, useContext, useEffect, useRef, useState } from 'react';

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
  const { GAME_PLOTS } = useContext(PlotContext);
  const { name, plants } = plot;

  // NOTE: can't store in GAME_PLOTS because trying to set state
  // in setInterval only updates last item in component array
  const [caterpillars, setCaterpillars] = useState<number>(GAME_PLOTS[name].caterpillars);
  const maxCaterpillarsReached = caterpillars >= plants * 10

  const savedCallback: MutableRefObject<(() => void)> = useRef(() => undefined); // { current: null }

  const callback = () => {
    if (plants > 0 && (!maxCaterpillarsReached)) {
      setCaterpillars(caterpillars + 1);
    }
  };

  useEffect(() => {
    savedCallback.current = callback;
  });

  useEffect(() => {
    const caterpillarRollCallback = () => {
      savedCallback.current();
    };
    const intervalid = setInterval(caterpillarRollCallback, 1000);

    return () => clearInterval(intervalid);
  }, []);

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

      <h4>Plants: {plants}</h4>

      {
        plants > 0 && (
          <>
            <h4>Caterpillars: {caterpillars}</h4>

            {
              maxCaterpillarsReached && (
                <p>Plant more {name} to get more caterpillars!</p>
              )
            }
          </>
        )
      }
    </div>
  );
};

export default Plot;