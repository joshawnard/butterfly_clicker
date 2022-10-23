import React, { useContext } from 'react';

import { plotName } from "../types/plotName";
import GameContext from "../GameContext";
import PlotContext from "../contexts/PlotContext";

import { PlotInterface } from "../types/sharedInterfaces";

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
  const {
    CRYSTALIS,
    CURRENCY_NAME,
    setCrystalis,
    setUnlocks,
    unlocks,
  } = useContext(GameContext);
  const { GAME_PLOTS } = useContext(PlotContext);

  const unlockPlot = (name: plotName) => {
    setUnlocks({
      ...unlocks,
      [name]: true,
    });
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
    let unlockedPlotNames: plotName[] = [];

    Object.keys(unlocks).forEach((name) => {
      if (unlocks[name]) {
        unlockedPlotNames.push(name as plotName);
      }
    });

    if (unlockedPlotNames.length) {
      return Math.max(
        ...Object.values(GAME_PLOTS).filter((plot) => {
          return unlockedPlotNames.includes(plot.name);
        }).map(plot => plot.order),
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
      <span>{price}</span>
      {' '}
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