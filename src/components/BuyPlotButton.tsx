import React, { useContext } from 'react';

import { plotName } from "../types/plotName";
import GameContext from "../GameContext";
import PlotContext from "../contexts/PlotContext";

import { PlotInterface } from "../types/sharedInterfaces";

interface Props {
  plot: PlotInterface;
}

const BuyPlotButton = ({ plot }: Props) => {
  const { name, order, price } = plot;
  const {
    CRYSTALIS,
    CURRENCY_NAME,
    setCrystalis,
  } = useContext(GameContext);
  const {
    GAME_PLOTS,
    setGamePlots,
  } = useContext(PlotContext);

  const unlockPlot = (name: plotName) => {
    setGamePlots({
      ...GAME_PLOTS,
      [name]: {
        ...GAME_PLOTS[name],
        unlocked: true,
      }
    })
  };

  const cannotAfford = (price: number): boolean => {
    return CRYSTALIS - price < 0;
  };

  const handleBuy = ({ price, name }: { price: number; name: plotName; }) => {
    if (CRYSTALIS - price < 0) {
      // TODO: implement toast notification
      throw Error(`Not enough ${CURRENCY_NAME}`);
    } else {
      // TODO: consider combining crystalis and inventory into one object for state update
      setCrystalis(CRYSTALIS - price);
      unlockPlot(name);
    }
  };

  const lastPlotUnlockOrder = (): number => {
    const unlockedPlots = Object.values(GAME_PLOTS).filter((plot) => {
      return plot.unlocked;
    });

    if (unlockedPlots.length) {
      return Math.max(...unlockedPlots.map(plot => plot.order));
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
      <span>{price}</span>
      {' '}
      <button
        data-testid={`buy-item-${name}`}
        disabled={handleDisabled()}
        onClick={() => {
          handleBuy({ name, price });
        }}
      >
        {buttonText}
      </button>
    </>
  );
};

export default BuyPlotButton;