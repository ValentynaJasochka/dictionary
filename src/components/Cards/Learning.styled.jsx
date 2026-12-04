import styled from 'styled-components';
import { tokens as t } from '../../designTokens';

export const LearningOverview = styled.div`
  width: 100%; margin-bottom: 8px; min-width: 0;
`;
export const LearningGroups = styled.div`
  display: flex; flex-wrap: nowrap; gap: 4px; padding: 4px;
  background: ${t.color.active}; border-radius: ${t.radius.md};
  button {
    flex: 1; min-width: 0; min-height: 44px; padding: 8px 4px;
    border: 0; border-radius: ${t.radius.sm}; background: transparent;
    color: ${t.color.muted}; cursor: pointer; font-size: 13px;
    display: flex; align-items: center; justify-content: center; gap: 6px;
    &[aria-pressed='true'] { background: ${t.color.surface}; color: ${t.color.accent}; font-weight: 600; box-shadow: ${t.shadow.card}; }
    &:hover { color: ${t.color.accent}; }
    span { font-size: 11px; font-variant-numeric: tabular-nums; }
  }
`;
export const LearningSummary = styled.div`
  display: flex; align-items: center; flex-wrap: wrap; gap: 8px 16px;
  margin-top: 12px; color: ${t.color.muted}; font-size: 12px;
  progress {
    flex: 1; min-width: 60px; max-width: 160px; height: 6px;
    border: 0; border-radius: 999px; overflow: hidden;
    appearance: none; background: ${t.color.border};
    &::-webkit-progress-bar { background: ${t.color.border}; }
    &::-webkit-progress-value { background: ${t.color.accent}; }
    &::-moz-progress-bar { background: ${t.color.accent}; }
  }
`;
export const LearningAction = styled.div`
  display: grid; grid-template-columns: minmax(72px, 1fr) minmax(0, 2fr);
  align-items: stretch; gap: 8px 12px; width: 100%; margin-top: 16px;
  > span {
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
    min-height: 44px; padding: 10px 12px; border-radius: ${t.radius.sm};
    background: ${t.color.panel}; border: 1px solid ${t.color.border};
    font-size: 13px; font-weight: 500; color: ${t.color.muted};
    > svg { flex-shrink: 0; }
  }
  > div { display: flex; align-items: stretch; gap: 8px; min-width: 0; }
  > div > button[aria-pressed] { flex: 1; min-width: 0; line-height: 1.4; }
  > div > button > svg { flex-shrink: 0; }
  > div:only-child { grid-column: 1 / -1; justify-content: flex-end; }
  @media (max-width: 380px) {
    gap: 8px; grid-template-columns: minmax(68px, 0.8fr) minmax(0, 2fr);
    > span { padding-inline: 8px; }
    > div > button[aria-pressed] { padding-inline: 8px; gap: 6px; }
  }
  button {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    min-height: 44px; padding: 10px 14px; border: 1px solid ${t.color.accent};
    border-radius: ${t.radius.sm}; font-size: 13px; font-weight: 500;
    color: ${t.color.accent}; background: ${t.color.active}; cursor: pointer;
    &:hover { background: ${t.color.accent}; color: #fff; }
    &[aria-expanded] {
      flex: 0 0 44px; padding: 0; border-color: ${t.color.border}; color: #a52c32;
      background: ${t.color.surface};
      &:hover, &[aria-expanded='true'] { background: #fdf0f0; border-color: #a52c32; }
    }
  }
`;
export const LearningEmpty = styled.div`
  width: 100%; padding: 32px 20px; text-align: center;
  background: ${t.color.surface}; border: 1px dashed ${t.color.border}; border-radius: ${t.radius.lg};
  h2 { font-size: 20px; margin: 0 0 8px; }
  p { color: ${t.color.muted}; font-size: 14px; margin: 0 0 16px; }
  button {
    min-height: 44px; padding: 10px 16px; border: 1px solid ${t.color.border};
    border-radius: ${t.radius.sm}; background: ${t.color.active}; color: ${t.color.accent}; cursor: pointer;
  }
`;
export const LearningMessage = styled.p`
  width: 100%; font-size: 13px; color: ${t.color.accent}; margin: 12px 0 0;
  &[role='alert'] { color: #a52c32; }
`;
