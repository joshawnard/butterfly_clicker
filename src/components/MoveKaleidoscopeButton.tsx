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
  const {
    kaleidoscopes,
    setKaleidoscopes,
    setCurrencyPerClick,
    CURRENCY_PER_CLICK,
  } = useContext(GameContext);
  const { name, price } = plot;
  const kaleidoscopesNum = kaleidoscopes[name];
  const requirement = Math.floor(
    (kaleidoscopesNum + 1) * (price * ((kaleidoscopesNum + 1) / 2))
  );

  const handleDisabled = () => {
    return butterflies < requirement;
  };

  const handleClick = () => {
    setKaleidoscopes({
      ...kaleidoscopes,
      [name]: kaleidoscopesNum + 1,
    });

    setButterflies(butterflies - requirement);

    setCurrencyPerClick(CURRENCY_PER_CLICK + Math.ceil(requirement * 0.01 + 1));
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
