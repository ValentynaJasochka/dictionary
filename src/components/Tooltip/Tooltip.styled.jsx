import styled from "styled-components";

export const Wrapper = styled.div`
  position: relative;
  display: inline-block;

  &:hover span,
  &:focus-within span {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
`;

export const Tip = styled.span`
  position: absolute;
  z-index: 1;
  bottom: -32px;
  left: 50%;
  transform: translateX(-50%) translateY(5px);
  background: #111;
  color: #fff;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  opacity: 0;
  pointer-events: none;
  transition: 0.2s;
  white-space: nowrap;
`;

export const Tooltip = ({ text, children }) => (
  <Wrapper>
    {children}
    <Tip>{text}</Tip>
  </Wrapper>
);
