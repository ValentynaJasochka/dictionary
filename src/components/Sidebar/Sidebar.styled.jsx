import styled from 'styled-components';
import { tokens as t } from '../../designTokens';

export const SidebarWrapper = styled.aside`
  flex: 0 0 248px;
  min-width: 0;
  width: 248px;
  min-height: calc(100dvh - 61px);
  background: ${t.color.panel};
  border-right: 1px solid ${t.color.border};
  padding: ${t.space.xxl} ${t.space.lg};
  @media (max-width: 1023px) { flex-basis: 228px; width: 228px; }
  @media (max-width: 767px) {
    flex-basis: auto; width: 100%; min-height: 0;
    background: ${t.color.background}; border: 0;
    padding: 8px max(16px, env(safe-area-inset-right)) 0 max(16px, env(safe-area-inset-left));
  }
`;
export const SidebarMenu = styled.div`
  @media (max-width: 767px) { display: none; }
`;
export const MobileSelectors = styled.div`
  display: none;
  @media (max-width: 767px) {
    display: grid; grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.8fr); gap: ${t.space.sm};
  }
`;
export const SelectField = styled.div`
  position: relative; min-width: 0;
  select {
    appearance: none; width: 100%; min-width: 0; min-height: 46px;
    border: 1px solid ${t.color.border}; border-radius: ${t.radius.md};
    background: #F1EFE9; color: ${t.color.text}; font-size: 16px;
    color-scheme: light;
    padding: 10px 32px 10px ${t.space.md}; text-overflow: ellipsis; cursor: pointer;
    &:hover:not(:disabled) { border-color: ${t.color.accent}; }
    &:disabled { opacity: 0.55; cursor: default; }
  }
  > svg { position: absolute; right: 10px; top: 15px; pointer-events: none; color: ${t.color.accent}; }
`;
export const GroupTitle = styled.h2`
  display: flex; justify-content: space-between; align-items: center;
  margin: 0 0 ${t.space.md}; padding-inline: ${t.space.md};
  color: ${t.color.muted}; font-size: 11px; font-weight: 600;
  text-transform: uppercase; letter-spacing: 1.4px;
  span { font-weight: 400; letter-spacing: 0; }
`;
export const LevelList = styled.div`
  display: grid; gap: ${t.space.xs}; margin-bottom: ${t.space.xxl};
  @media (max-width: 767px) { margin-top: ${t.space.lg}; }
`;
export const TopicList = styled.div`display: grid; gap: ${t.space.xs};`;
export const NavItem = styled.button`
  width: 100%; min-width: 0; min-height: 44px;
  display: flex; align-items: center; gap: ${t.space.sm};
  border: 0; border-radius: ${t.radius.sm}; padding: 10px ${t.space.md};
  background: transparent; color: ${t.color.muted};
  font-size: 13px; text-align: left; line-height: 1.45; cursor: pointer;
  > span:first-of-type { flex: 1; overflow-wrap: anywhere; }
  &[aria-pressed='true'] { background: ${t.color.active}; color: ${t.color.accent}; font-weight: 500; }
  &:hover { background: ${t.color.active}; color: ${t.color.accent}; }
  &:active { background: ${t.color.border}; }
`;
export const Count = styled.span`
  font-size: 10px; font-variant-numeric: tabular-nums; opacity: 0.85;
`;
// Compatibility for the existing reusable tree item.
export const Topic = NavItem;
export const Folder = styled(NavItem)`padding-left: ${t.space.xl};`;
