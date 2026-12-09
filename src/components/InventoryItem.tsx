import React from 'react';

import { PlotId } from '../game/config';

interface Props {
  amount: number;
  name: string;
  plotName: PlotId;
}

const InventoryItem = ({
  amount,
  name,
  plotName,
}: Props): React.JSX.Element => {
  return (
    <li data-testid={`inventory-item-${plotName}-${name}`}>
      {name} - {amount}
    </li>
  );
};

export default InventoryItem;
