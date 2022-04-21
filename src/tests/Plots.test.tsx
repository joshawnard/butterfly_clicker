import React from 'react';
import { render, screen } from '@testing-library/react';

import GameContext from '../GameContext';
import gameContextFixture from "./fixtures/gameContextFixture";
import INITIAL_GAME_PLOTS from "../items/initialGamePlots";
import Plots from "../components/Plots";
import userEvent from "@testing-library/user-event";


const gameContextMock = gameContextFixture;

describe("<Plots />", () => {
  describe("buy plot buttons", () => {
    test("can unlock a plot", () => {
      const thisGameContextMock = {
        ...gameContextMock,
        CRYSTALIS: INITIAL_GAME_PLOTS["cabbage"].price,
      }
      render(
        <GameContext.Provider value={thisGameContextMock}>
          <Plots />
        </GameContext.Provider>
      );

      const buyCabbagePlotButton = screen.getByRole('button', { name: 'Unlock cabbage plot' });

      userEvent.click(buyCabbagePlotButton);

      expect(screen.getByTestId('unlocked-plot-section-cabbage')).toBeInTheDocument();
    });

    test("plots are unlocked incrementally", () => {
      // Cabbage must be unlocked before fennel
      const thisGameContextMock = {
        ...gameContextMock,
        CRYSTALIS: 100000, // Plenty of monies
      }
      render(
        <GameContext.Provider value={thisGameContextMock}>
          <Plots />
        </GameContext.Provider>
      );

      const buyCabbagePlotButton = screen.getByRole('button', { name: 'Unlock cabbage plot' });
      const buyFennelPlotButton = screen.getByRole('button', { name: 'Unlock fennel plot' });

      expect(buyCabbagePlotButton).not.toBeDisabled();
      expect(buyFennelPlotButton).toBeDisabled();

      userEvent.click(buyCabbagePlotButton);

      // Buying previous plot unlocks the next

      expect(buyFennelPlotButton).not.toBeDisabled();
    });
  });
});