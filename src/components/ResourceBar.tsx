import React from 'react';

import MineCrystalis from './MineCrystalis';
import MineFertilizer from './MineFertilizer';
import MineWater from './MineWater';

const ResourceBar = () => {
  return (
    <div
      className="resource-bar"
      data-testid="resource-bar"
    >
      <ul>
        <li>
          <MineCrystalis />
        </li>
          
        <li>
          <MineFertilizer />  
        </li>

        <li>
          <MineWater />
        </li>
      </ul>
    </div>
  );
};

export default ResourceBar;