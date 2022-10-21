import React from 'react';
import { render, screen } from '@testing-library/react';

import INITIAL_GAME_PLOTS from "../items/initialGamePlots";
import userEvent from "@testing-library/user-event";
import ButterflyClicker from "../ButterflyClicker";

describe("<Plots />", () => {
  describe("buy plot buttons", () => {
    test("can unlock a plot", () => {
      render(
        <ButterflyClicker initialCrystalis={INITIAL_GAME_PLOTS["cabbage"].price} />
      );

      const buyCabbagePlotButton = screen.getByRole('button', { name: 'Unlock cabbage plot' });

      userEvent.click(buyCabbagePlotButton);

      expect(screen.getByTestId('unlocked-plot-section-cabbage')).toBeInTheDocument();
    });

    test("plots are unlocked incrementally", () => {
      // Cabbage must be unlocked before fennel
      render(
        <ButterflyClicker initialCrystalis={100000} />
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