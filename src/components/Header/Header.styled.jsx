import styled from 'styled-components';
import { tokens as t } from '../../designTokens';

export const HeaderWrapper = styled.header`
  background: ${t.color.brand};
  color: ${t.color.brandText};
  border-bottom: 1px solid ${t.color.border};
`;
export const Navigation = styled.nav`
  min-height: 56px;
  max-width: 1600px;
  margin: auto;
  padding: ${t.space.sm} ${t.space.xl};
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: ${t.space.xl};
  @media (max-width: 1023px) { gap: ${t.space.md}; padding: ${t.space.lg}; }
  @media (max-width: 767px) {
    min-height: 56px; gap: ${t.space.sm}; flex-wrap: nowrap;
    padding: max(10px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) 10px max(16px, env(safe-area-inset-left));
  }
`;
export const Brand = styled.div`
  display: flex;
  gap: ${t.space.md};
  align-items: center;
  margin-right: auto;
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.6px;
  > svg { color: ${t.color.brandText}; flex-shrink: 0; }
  > small { font-size: 12px; font-weight: 400; letter-spacing: 0; margin-left: 4px; color: ${t.color.brandText}; }
  span span { display: block; font-size: 11px; font-weight: 400; letter-spacing: 0; color: ${t.color.muted}; }
  @media (max-width: 767px) {
    margin-right: auto; min-width: 0;
    > span { display: block; font-size: 22px; letter-spacing: -0.6px; }
    > small { display: none; }
  }
`;
export const Languages = styled.div`
  display: flex;
  flex-wrap: wrap;
  padding: ${t.space.xs};
  gap: ${t.space.xs};
  border: 1px solid ${t.color.border};
  border-radius: ${t.radius.md};
  @media (max-width: 767px) {
    flex: 1; min-width: 0; gap: 0; padding: 2px; border: 0;
    > button { flex: 1; min-width: 0; min-height: 44px; padding: 8px 5px; font-size: 12px; }
  }
`;
export const StyledLink = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: ${t.space.sm};
  min-height: 40px;
  padding: ${t.space.sm} ${t.space.md};
  border: 0;
  border-radius: ${t.radius.sm};
  background: ${({ $active }) => $active ? t.color.active : 'transparent'};
  color: ${({ $active }) => $active ? t.color.accent : t.color.muted};
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  &:hover { background: ${t.color.active}; color: ${t.color.accent}; }
  &:active { transform: translateY(1px); }
`;
export const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: ${t.space.md};
  @media (max-width: 767px) { flex-wrap: nowrap; gap: ${t.space.xs}; flex-shrink: 0; }
`;
export const AddButton = styled(StyledLink)`
  background: ${t.color.accent};
  color: ${t.color.surface};
  padding-inline: ${t.space.lg};
  &:hover:not(:disabled) { background: ${t.color.accentHover}; color: white; }
  &:disabled { opacity: 0.5; }
  @media (max-width: 767px) {
    order: -1; width: 44px; height: 44px; padding: 0;
    > span { display: none; }
  }
`;
export const MoreWrapper = styled.div`position: relative;`;
export const MoreButton = styled(StyledLink)`
  display: none;
  @media (max-width: 767px) { display: inline-flex; width: 44px; height: 44px; padding: 0; }
`;
export const MorePanel = styled.div`
  @media (max-width: 767px) {
    display: ${({ $open }) => $open ? 'block' : 'none'};
    position: absolute; right: 0; top: calc(100% + 8px); z-index: 5;
    width: min(260px, calc(100vw - 32px)); padding: ${t.space.sm};
    background: ${t.color.panel}; border: 1px solid ${t.color.border};
    border-radius: ${t.radius.md}; box-shadow: ${t.shadow.card};
    > button { width: 100%; justify-content: flex-start; min-height: 44px; }
  }
`;
