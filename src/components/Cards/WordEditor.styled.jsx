import styled from 'styled-components';
import { tokens as t } from '../../designTokens';

export const Editor = styled.form`
  width: 100%; max-width: 660px; margin: auto;
  background: ${t.color.surface}; border: 1px solid ${t.color.border};
  border-radius: ${t.radius.lg}; padding: clamp(20px, 4vw, 32px);
  box-shadow: ${t.shadow.card};
  h2 { margin: 0 0 8px; font-size: 24px; letter-spacing: -0.6px; }
  > p { margin: 0 0 24px; color: ${t.color.muted}; font-size: 13px; }
`;
export const Fields = styled.div`
  display: grid; gap: 20px;
  @media (min-width: 768px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
`;
export const Field = styled.label`
  display: flex; flex-direction: column; min-width: 0; gap: 8px;
  color: ${t.color.text}; font-size: 13px; font-weight: 500;
  > span { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
  small { font-size: 11px; font-weight: 400; color: ${t.color.muted}; }
  input, textarea {
    width: 100%; min-width: 0; min-height: 48px; padding: 12px 14px;
    font-size: 16px; font-weight: 400; line-height: 1.5;
    color: ${t.color.text}; background: ${t.color.panel};
    border: 1px solid ${t.color.border}; border-radius: ${t.radius.sm};
    &:focus { outline: 2px solid ${t.color.accent}; outline-offset: 2px; background: ${t.color.surface}; }
    &::placeholder { color: ${t.color.muted}; opacity: 0.8; }
  }
  input:required { border-color: ${t.color.accent}; }
  textarea { min-height: 110px; resize: vertical; }
`;
export const Actions = styled.div`
  display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 10px;
  margin-top: 24px; padding-top: 20px; border-top: 1px solid ${t.color.border};
`;
export const ActionButton = styled.button`
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  min-height: 44px; padding: 10px 16px; border-radius: ${t.radius.sm};
  border: 1px solid ${({ $primary }) => $primary ? t.color.accent : t.color.border};
  background: ${({ $primary }) => $primary ? t.color.accent : t.color.surface};
  color: ${({ $primary }) => $primary ? '#fff' : t.color.text};
  font-size: 13px; font-weight: 500; cursor: pointer;
  &:hover { background: ${({ $primary }) => $primary ? t.color.accentHover : t.color.active}; }
`;
export const EditorError = styled.p`color: #a52c32 !important; margin: 16px 0 0 !important;`;
export const GroupToolbar = styled.div`
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap;
  gap: 12px; max-width: 660px; margin: 0 auto 20px;
  > span { color: ${t.color.muted}; font-size: 12px; overflow-wrap: anywhere; min-width: 0; }
`;
