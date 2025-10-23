import React from 'react';

import MineCrystalis from './MineCrystalis';
import MineFertilizer from './MineFertilizer';
import MineWater from './MineWater';

const ResourceBar = () => {
  return (
    <div className="resource-bar" data-testid="resource-bar">
      <div>
        <MineCrystalis />
      </div>

      <div>
        <MineFertilizer />
      </div>

      <div>
        <MineWater />
      </div>
    </div>
  );
};

export default ResourceBar;
