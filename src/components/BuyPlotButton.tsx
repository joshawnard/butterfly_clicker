import React, { useContext } from 'react';

import { plotName } from "../types/plotName";
import GameContext from "../GameContext";

interface Props {
  name: plotName;
  price: number;
}

const BuyPlotButton = ({
  name,
  price,
}: Props) => {
  const {
    CRYSTALIS,
    CURRENCY_NAME,
    setCrystalis,
  } = useContext(GameContext);

  const unlockPlot = () => {
    // TODO: Need to store plots in state. Maybe PlotProvider
    // and can update locked property.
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
      unlockPlot();
    }
  };

  return (
    <button
        data-testid={`buy-item-${name}`}
        disabled={cannotAfford(price)}
        onClick={() => {
          handleBuy({ name, price });
        }}
      >
        {price}
        <br />
        Unlock {name} plot
      </button>
  );
};

export default BuyPlotButton;