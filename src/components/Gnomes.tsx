import { useContext } from 'react';
import GameContext from '../GameContext';

const GNOME_HIRE_PRICE = 100;

const Gnomes = () => {
  const { unlocks } = useContext(GameContext);

  if (!unlocks.gnome_village) {
    return null;
  }

  return (
    <div style={{ padding: '2rem', borderRight: '1px solid gray' }}>
      <h3>🧙🏼‍♂️ Gnomes</h3>
      <div>Hire Gnome</div>
      <div>Build Gnome Hut</div>
      Assign Gnomes
    </div>
  );
};

export default Gnomes;
