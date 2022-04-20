import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import App from "../App";

describe('App', () => {
  describe('clicking mine crystalis', () => {
    test('increments CRYSTALIS', () => {
      render(<App />);
      
      
      userEvent.click(
        screen.getByRole('button', { name: 'Mine Crystalis' })
      );
    });
  });
});