import React, { useContext } from 'react';
import GameContext from '../GameContext';
import butterflyNames from '../utils/getButterflyName';

const FlowerGarden = () => {
  const { KALEIDOSCOPES } = useContext(GameContext);

  return (
    <div>
      <h2>Flower Garden</h2>

      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        {Object.entries(KALEIDOSCOPES).map((kaleidoscope) => {
          const name = kaleidoscope[0];
          const value = kaleidoscope[1];

          if (KALEIDOSCOPES[name]) {
            return (
              <div
                key={name}
                style={{
                  display: 'inline-block',
                  marginRight: '1rem',
                  maxWidth: '20%',
                }}
              >
                <h3>{butterflyNames[name]}</h3>

                {[...Array(value)].map((num, i) => {
                  return (
                    <span key={`${num}-${i}`} style={{ padding: '1px' }}>
                      &#129419;
                    </span>
                  );
                })}
              </div>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
};

export default FlowerGarden;
