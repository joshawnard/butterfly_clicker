import { plotName } from '../types/plotName';

interface Props {
  amount: number;
  name: string;
  plotName: plotName;
}

const InventoryItem = ({ amount, name, plotName }: Props): JSX.Element => {
  return (
    <li data-testid={`inventory-item-${plotName}-${name}`}>
      {name} - {amount}
    </li>
  );
};

export default InventoryItem;
