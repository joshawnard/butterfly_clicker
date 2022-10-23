import React, { useContext } from "react";
import GameContext from "../GameContext";
import butterflyNames from "../utils/getButterflyName";

const FlowerGarden = () => {
  const { kaleidoscopes } = useContext(GameContext);

  return (
    <div>
      <h2>
        Flower Garden
      </h2>

      {
        Object.entries(kaleidoscopes).map((kaleidoscope) => {
          const name = kaleidoscope[0];
          const value = kaleidoscope[1];

          if (kaleidoscopes[name]) {
            return (
              <span
                key={name}
                style={{ display: 'inline-block', marginRight: '1rem' }}
              >
                <span>&#129419;</span>
                {' '}
                {butterflyNames[name]} - {value}
              </span>
            );
          }

          return null;
        })
      }
    </div>
  );
};

export default FlowerGarden;