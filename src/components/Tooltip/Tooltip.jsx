import React from "react";
import { Tip, Wrapper } from "./Tooltip.styled";

export const Tooltip = ({ text, children }) => (
  <Wrapper>
    {children}
    <Tip>{text}</Tip>
  </Wrapper>
);