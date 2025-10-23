import React, { Dispatch, SetStateAction, useContext } from 'react';
import { PlotInterface } from '../types/sharedInterfaces';
import GameContext from '../GameContext';

interface Props {
  butterflies: number;
  plot: PlotInterface;
  setButterflies: Dispatch<SetStateAction<number>>;
}

const MoveKaleidoscopeButton = ({
  butterflies,
  plot,
  setButterflies,
}: Props): JSX.Element => {
  const { KALEIDOSCOPES, setKaleidoscopes, setCurrencyRate, CURRENCY_RATE } =
    useContext(GameContext);
  const { name, price } = plot;
  const kaleidoscopesNum = KALEIDOSCOPES[name];
  const requirement = Math.floor(
    (kaleidoscopesNum + 1) * (price * ((kaleidoscopesNum + 1) / 2))
  );

  const handleDisabled = () => {
    return butterflies < requirement;
  };

  const handleClick = () => {
    setKaleidoscopes({
      ...KALEIDOSCOPES,
      [name]: kaleidoscopesNum + 1,
    });

    setButterflies(butterflies - requirement);

    setCurrencyRate(CURRENCY_RATE + Math.ceil(requirement * 0.08 + 1));
  };

  return (
    <div>
      <button
        data-testid={`move-kaleidoscope-${name}`}
        disabled={handleDisabled()}
        onClick={handleClick}
        type="button"
      >
        ({requirement}) Move to Flower Garden
      </button>
    </div>
  );
};

export default MoveKaleidoscopeButton;
