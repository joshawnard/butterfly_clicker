import React from 'react';

import MineCrystalis from './MineCrystalis';
import MineFertilizer from './MineFertilizer';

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
      </ul>
    </div>
  );
};

export default ResourceBar;