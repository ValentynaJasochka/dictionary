import styled from 'styled-components';
import { tokens as t } from '../../designTokens';

export const CategorySelect = styled.label`
  display: grid; width: 100%; gap: ${t.space.sm}; margin-bottom: ${t.space.xl};
  font-size: 13px; color: ${t.color.muted};
  select {
    width: 100%; min-height: 46px; padding: 10px 12px; border: 1px solid ${t.color.border};
    border-radius: ${t.radius.sm}; background: ${t.color.surface}; color: ${t.color.text}; font: inherit;
  }
`;
export const Lesson = styled.article`
  width: 100%; min-width: 0; overflow-wrap: anywhere; padding: ${t.space.xxl};
  border: 1px solid ${t.color.border}; border-radius: ${t.radius.lg};
  background: ${t.color.surface}; box-shadow: ${t.shadow.card};
  h2 { margin: ${t.space.lg} 0; font-size: clamp(24px, 4vw, 30px); line-height: 1.3; letter-spacing: -0.5px; }
  h3 { margin: 0 0 ${t.space.sm}; font-size: 12px; color: ${t.color.muted}; font-weight: 600; }
  p { margin: 0; font-size: 15px; line-height: 1.75; }
  .translation { color: ${t.color.muted}; font-size: 14px; margin-top: ${t.space.xs}; }
  > a { display: inline-block; color: ${t.color.accent}; font-size: 12px; margin-top: ${t.space.xl}; text-underline-offset: 3px; }
  @media (max-width: 767px) { padding: ${t.space.xl} ${t.space.lg}; }
`;
export const LessonHeader = styled.header`
  > span { display: inline-flex; align-items: center; gap: ${t.space.sm}; font-size: 12px; color: ${t.color.accent}; }
`;
export const LessonSection = styled.section`
  margin-top: ${t.space.xl}; padding-top: ${t.space.xl}; border-top: 1px solid ${t.color.border};
`;
export const Pattern = styled.p`
  background: ${t.color.active}; padding: ${t.space.md} ${t.space.lg}; border-radius: ${t.radius.sm};
  margin-bottom: ${t.space.xl} !important; color: ${t.color.accent}; font-weight: 500;
`;
export const Phrase = styled.p`font-weight: 600; margin-bottom: ${t.space.sm} !important;`;
export const Practice = styled.form`
  margin-top: ${t.space.xl}; padding-top: ${t.space.xl}; border-top: 1px solid ${t.color.border};
  fieldset { border: 0; padding: 0; margin: 0; min-width: 0; }
  legend { width: 100%; padding: 0; font-size: 15px; line-height: 1.65; margin-bottom: ${t.space.md}; }
`;
export const Options = styled.div`
  display: flex; flex-wrap: wrap; gap: ${t.space.sm}; margin: ${t.space.md} 0 ${t.space.lg};
  label {
    display: flex; align-items: center; gap: ${t.space.sm}; min-height: 46px;
    padding: 10px 16px; border: 1px solid ${t.color.border}; border-radius: ${t.radius.sm};
    font-size: 14px; cursor: pointer; max-width: 100%;
  }
  label[data-selected="true"] { background: ${t.color.active}; border-color: ${t.color.accent}; }
  input { margin: 0; flex-shrink: 0; accent-color: ${t.color.accent}; }
  label:focus-within { outline: 2px solid ${t.color.accent}; outline-offset: 2px; }
  fieldset:disabled & label { cursor: default; }
`;
export const Feedback = styled.div`
  padding: ${t.space.lg}; margin-bottom: ${t.space.md}; border-radius: ${t.radius.sm};
  background: ${({ $correct }) => $correct ? t.color.active : '#FFF3DC'};
  strong { display: flex; align-items: center; gap: ${t.space.sm}; font-size: 14px; margin-bottom: ${t.space.sm}; }
  p { font-size: 14px; }
`;
export const PracticeButton = styled.button`
  min-height: 44px; padding: 10px 18px; border-radius: ${t.radius.sm}; border: 0;
  background: ${t.color.accent}; color: white; font: inherit; font-size: 13px; font-weight: 500; cursor: pointer;
  &:disabled { opacity: 0.45; cursor: default; }
  &:hover:not(:disabled) { background: ${t.color.accentHover}; }
`;
