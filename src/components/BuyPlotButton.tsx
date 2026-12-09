import React, { useContext } from 'react';

import { plotName } from '../types/plotName';
import GameContext from '../GameContext';
import PlotContext from '../contexts/PlotContext';

import { PlotInterface } from '../types/sharedInterfaces';
import { RESOURCE_TYPE } from '../types/resource';

interface Props {
  plot: PlotInterface;
}

const unlockPlotButtonStyle = {
  backgroundColor: 'aliceblue',
  borderRadius: '10px',
  padding: '2rem',
};

const BuyPlotButton = ({ plot }: Props) => {
  const { name, order, price } = plot;
  const { CURRENCY_NAME, RESOURCES, setResource, setUnlocks, UNLOCKS } =
    useContext(GameContext);
  const { CURRENCY } = RESOURCES;
  const { GAME_PLOTS } = useContext(PlotContext);

  const unlockPlot = (name: plotName) => {
    setUnlocks(name);
  };

  const cannotAfford = (price: number): boolean => {
    return CURRENCY - price < 0;
  };

  const handleBuy = ({ price, name }: { price: number; name: plotName }) => {
    if (CURRENCY - price < 0) {
      // TODO: implement toast notification
      throw Error(`Not enough ${CURRENCY_NAME}`);
    } else {
      setResource(RESOURCE_TYPE.CURRENCY, CURRENCY - price);
      unlockPlot(name);
    }
  };

  const lastPlotUnlockOrder = (): number => {
    const unlockedPlotNames: plotName[] = [];

    Object.keys(UNLOCKS).forEach((name) => {
      if (UNLOCKS[name]) {
        unlockedPlotNames.push(name as plotName);
      }
    });

    if (unlockedPlotNames.length) {
      return Math.max(
        ...Object.values(GAME_PLOTS)
          .filter((plot) => {
            return unlockedPlotNames.includes(plot.name);
          })
          .map((plot) => plot.order)
      );
    }

    return 0;
  };

  const handleDisabled = (): boolean => {
    if (lastPlotUnlockOrder() + 1 < order) {
      return true;
    }

    return cannotAfford(price);
  };

  const buttonText = `Unlock ${name} plot`;

  return (
    <>
      <span>{price}</span>{' '}
      <button
        data-testid={`buy-item-${name}`}
        disabled={handleDisabled()}
        onClick={() => {
          handleBuy({ name, price });
        }}
        style={unlockPlotButtonStyle}
      >
        {buttonText}
      </button>
    </>
  );
};

export default BuyPlotButton;
