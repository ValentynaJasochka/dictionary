import styled from 'styled-components';
import { tokens as t } from '../../designTokens';

export const CardWrapper = styled.div`
  width: 100%; max-width: 660px; min-width: 0; margin: auto;
  display: flex; flex-direction: column; align-items: center;
`;
export const ProgressHeader = styled.div`
  width: 100%; display: flex; align-items: center; justify-content: space-between;
  gap: ${t.space.lg}; margin-bottom: ${t.space.md}; font-size: 13px; color: ${t.color.muted};
  > span:first-child { display: flex; align-items: center; flex-wrap: wrap; gap: ${t.space.sm}; min-width: 0; }
  > span:first-child > span { overflow-wrap: anywhere; }
`;
export const Counter = styled.span`font-size: 12px; color: ${t.color.muted}; white-space: nowrap; font-variant-numeric: tabular-nums;`;
export const ProgressTrack = styled.div`
  width: 100%; height: 4px; border-radius: ${t.radius.pill}; background: ${t.color.border};
  overflow: hidden; margin-bottom: ${t.space.md};
  span { display: block; height: 100%; background: ${t.color.accent}; border-radius: inherit; transition: width 180ms ease; }
  @media (prefers-reduced-motion: reduce) { span { transition: none; } }
`;
export const Card = styled.button`
  display: block; width: 100%; padding: 0; border: 0; border-radius: ${t.radius.lg};
  background: transparent; color: ${t.color.text}; cursor: pointer;
  perspective: 1200px; text-align: center; -webkit-tap-highlight-color: transparent;
  &:hover { box-shadow: 0 16px 40px rgba(38, 62, 40, 0.08); }
`;
export const CardInner = styled.span`
  display: grid; grid-template-rows: minmax(0, 1fr);
  width: 100%; height: 360px; position: relative;
  transform-style: preserve-3d; transition: transform 260ms ease;
  transform: ${({ $flipped }) => $flipped ? 'rotateY(180deg)' : 'rotateY(0)'};
  @media (max-width: 767px) { height: 320px; }
  @media (prefers-reduced-motion: reduce) { transition: none; }
`;
export const CardFront = styled.span`
  grid-area: 1 / 1; min-width: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden;
  display: flex; flex-direction: column; align-items: center; justify-content: safe center;
  gap: ${t.space.xl}; padding: 40px ${t.space.xxl} ${t.space.xxl};
  background: ${t.color.surface}; border: 1px solid ${t.color.border}; border-radius: ${t.radius.lg};
  box-shadow: ${t.shadow.card}; overflow-wrap: anywhere; overflow: auto;
  > * { flex-shrink: 0; }
  @media (max-width: 767px) { padding: ${t.space.xxl} ${t.space.xl}; gap: ${t.space.lg}; border: 0; }
`;
export const CardBack = styled(CardFront)`transform: rotateY(180deg);`;
export const Word = styled.span`
  display: block; width: 100%; font-weight: 500; letter-spacing: -1.5px; line-height: 1.15;
  font-size: ${({ $quiz, $translation }) => $quiz ? 'clamp(22px, 2.5vw, 28px)' : $translation ? 'clamp(26px, 3vw, 36px)' : 'clamp(36px, 4vw, 54px)'};
  @media (max-width: 767px) {
    letter-spacing: -0.8px;
    font-size: ${({ $quiz, $translation, $long }) => $quiz ? '22px' : $translation ? '28px' : $long ? 'clamp(28px, 8vw, 36px)' : 'clamp(36px, 10vw, 44px)'};
  }
`;
export const Sentence = styled.span`
  display: block; width: 100%; font-size: 15px; line-height: 1.75;
  color: ${({ $muted }) => $muted ? t.color.muted : t.color.text};
  text-align: ${({ $center }) => $center ? 'center' : 'left'};
`;
export const Label = styled.span`
  display: inline-block; font-size: 11px; font-weight: 500; letter-spacing: 0.4px;
  color: ${t.color.accent}; background: ${t.color.active}; border-radius: ${t.radius.pill};
  padding: ${t.space.xs} 10px;
`;
export const CardHint = styled.span`
  display: flex; align-items: center; justify-content: center; gap: ${t.space.sm};
  font-size: 11px; line-height: 1.6; color: ${t.color.muted}; font-weight: 400;
  margin: ${({ $outside }) => $outside ? `${t.space.lg} 0 0` : `${t.space.sm} 0 0`};
  @media (max-width: 767px) { ${({ $outside }) => $outside && 'display: none;'} }
`;
export const Example = styled.span`
  display: grid; gap: ${t.space.sm}; width: 100%; padding-top: ${t.space.lg}; border-top: 1px solid ${t.color.border};
`;
export const NavButtons = styled.div`
  display: flex; align-items: center; justify-content: center; gap: ${t.space.xl}; margin-top: ${t.space.xxl};
  @media (max-width: 767px) { gap: ${t.space.xxl}; margin-top: ${t.space.xl}; }
`;
export const Button = styled.button`
  width: 46px; height: 46px; display: grid; place-items: center;
  border: 1px solid ${t.color.border}; border-radius: ${t.radius.pill};
  background: ${t.color.panel}; color: ${t.color.text}; cursor: pointer;
  &:hover:not(:disabled) { color: ${t.color.accent}; background: ${t.color.active}; border-color: ${t.color.accent}; }
  &:active:not(:disabled) { transform: scale(0.96); }
  &:disabled { opacity: 0.35; }
  @media (max-width: 767px) { width: 52px; height: 52px; }
`;

export const CardShell = styled.div`position: relative; width: 100%; min-width: 0;`;
