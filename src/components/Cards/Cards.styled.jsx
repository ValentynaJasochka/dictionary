import styled from "styled-components";

export const CardWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  /* margin-top: 40px; */
  gap:40px;
`;

export const Card = styled.div`
  width: ${({ quiz }) => (quiz ? "680px" : "400px")};
  height: ${({ quiz }) => (quiz ? "460px" : "300px")};
  perspective: 1000px;
  cursor: pointer;
`;

export const CardInner = styled.div`
  width: 100%;
  height: 100%;
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.6s;
  transform: ${({ flipped }) =>
    flipped ? "rotateY(180deg)" : "rotateY(0)"};
`;

export const CardSide = styled.div`
  position: absolute;
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  background: #f9fafb;
  border-radius: 12px;
  padding: 28px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  overflow-y: auto;
  box-sizing: border-box;
`;

export const CardFront = styled(CardSide)`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
`;

export const CardBack = styled(CardSide)`
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  transform: rotateY(180deg);
`;

export const Word = styled.h2`
  margin-bottom: 12px;
`;

export const Sentence = styled.p`
  font-size: 18px;
  color: #555;
  text-align: left;
`;

export const Label = styled.h3`
  font-size: 14px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #6b7280;
  margin-bottom: 12px;
`;

export const NavButtons = styled.div`
  margin-top: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const Button = styled.button`
  padding: 4px 10px;
`;
