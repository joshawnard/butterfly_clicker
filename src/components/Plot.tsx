import React, { MutableRefObject, useContext, useEffect, useRef, useState } from 'react';

import { PlotInterface } from "../types/sharedInterfaces";
import BuyPlotButton from "./BuyPlotButton";
import GameContext from "../GameContext";
import PlantSeedButton from "./PlantSeedButton";
import PlotContext from "../contexts/PlotContext";
import MoveKaleidoscopeButton from "./MoveKaleidoscopeButton";

interface Props {
  plot: PlotInterface;
}

// TODO Move butterfly group to flower garden
// exponentially more butterflies needed
// Adds to ticket selling rate

const Plot = ({ plot }: Props): JSX.Element => {
  // OFFICIAL
  // const CATERPILLAR_INTERVAL = 10000;
  // const BUTTERFLY_INTERVAL = 10000;

  // PLAYTEST
  const CATERPILLAR_INTERVAL = 800;
  const BUTTERFLY_INTERVAL = 800;

  const { unlocks } = useContext(GameContext);
  const { GAME_PLOTS } = useContext(PlotContext);
  const { name, plants } = plot;

  // NOTE: can't store in GAME_PLOTS because trying to set state
  // in setInterval only updates last item in component array
  const [butterflies, setButterflies] = useState<number>(GAME_PLOTS[name].butterflies);
  const [caterpillars, setCaterpillars] = useState<number>(GAME_PLOTS[name].caterpillars);

  const MAX_CATERPILLARS = plants * 10;
  const maxCaterpillarsReached = caterpillars >= plants * 10

  const savedButterflyCallback: MutableRefObject<(() => void)> = useRef(() => undefined);
  const savedCaterpillarCallback: MutableRefObject<(() => void)> = useRef(() => undefined);

  const butterflyCallback = () => {
    if (caterpillars > 0) {
      const butterflyRoll = Math.floor(caterpillars * Math.random());

      if (Math.random() > 0.67) {
        setButterflies(butterflies + butterflyRoll);
        setCaterpillars(caterpillars - butterflyRoll)
      }
    }
  };

  const caterpillarCallback = () => {
    if (plants > 0 && (!maxCaterpillarsReached)) {
      const caterpillarRoll = caterpillars + Math.floor((plants + 1) * Math.random());

      const roll = Math.random();
      if (roll > 0.34) {
        setCaterpillars(caterpillarRoll);
      }
    }
  };

  useEffect(() => {
    savedButterflyCallback.current = butterflyCallback;
  });

  useEffect(() => {
    savedCaterpillarCallback.current = caterpillarCallback;
  });

  useEffect(() => {
    const butterflyHatchCallback = () => {
      savedButterflyCallback.current();
    };
    const intervalid = setInterval(butterflyHatchCallback, BUTTERFLY_INTERVAL);

    return () => clearInterval(intervalid);
  }, []);

  useEffect(() => {
    const caterpillarRollCallback = () => {
      savedCaterpillarCallback.current();
    };
    const intervalid = setInterval(caterpillarRollCallback, CATERPILLAR_INTERVAL);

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
            <h4>Caterpillars: {caterpillars} / {MAX_CATERPILLARS}</h4>

            {
              maxCaterpillarsReached && (
                <p>Plant more {name} to get more caterpillars!</p>
              )
            }
          </>
        )
      }

      {
        butterflies > 0 && (
          <h4>Butterflies: {butterflies}</h4>
        )
      }

      <MoveKaleidoscopeButton
        butterflies={butterflies}
        plot={plot}
        setButterflies={setButterflies}
      />
    </div>
  );
};

export default Plot;