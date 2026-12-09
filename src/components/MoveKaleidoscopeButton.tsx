import React, { Dispatch, SetStateAction, useContext } from 'react';
import { PlotInterface } from '../types/sharedInterfaces';
import GameContext from '../GameContext';
import { RESOURCE_RATE_TYPE } from '../types/resource';

interface Props {
  butterflies: number;
  plot: PlotInterface;
  setButterflies: Dispatch<SetStateAction<number>>;
}

const MoveKaleidoscopeButton = ({
  butterflies,
  plot,
  setButterflies,
}: Props): React.JSX.Element => {
  const { KALEIDOSCOPES, RESOURCE_RATES, setKaleidoscopes, setResourceRate } =
    useContext(GameContext);
  const { CURRENCY_RATE } = RESOURCE_RATES;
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

    setResourceRate(
      RESOURCE_RATE_TYPE.CURRENCY_RATE,
      CURRENCY_RATE + Math.ceil(requirement * 0.08 + 1)
    );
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
