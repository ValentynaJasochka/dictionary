import styled from 'styled-components';
import { tokens as t } from '../designTokens';

export const PageWrapper = styled.div`
  min-height: 100dvh;
  padding-inline: var(--safe-left, 0px) var(--safe-right, 0px);
  background: ${t.color.background};
`;
export const Container = styled.div`
  width: 100%; max-width: 1600px; margin: auto;
`;
export const Layout = styled.div`display: flex; min-width: 0;`;
export const MainContent = styled.main`
  display: flex; flex: 1; min-width: 0; align-items: stretch;
  @media (max-width: 767px) { flex-direction: column; }
`;
export const ContentArea = styled.section`
  flex: 1;
  min-width: 0;
  padding: 20px clamp(24px, 4vw, 64px) max(20px, var(--safe-bottom, 0px));
  @media (max-width: 1023px) { padding: 16px ${t.space.xl} max(16px, var(--safe-bottom, 0px)); }
  @media (max-width: 767px) {
    padding: 8px 16px max(32px, var(--safe-bottom, 0px));
  }
`;
export const PageHeading = styled.div`
  max-width: 660px;
  margin: 0 auto ${t.space.md};
  h1 { margin: 0 0 ${t.space.sm}; font-size: clamp(26px, 3vw, 32px); font-weight: 600; letter-spacing: -1px; }
  p { color: ${t.color.muted}; margin: 0; font-size: 14px; line-height: 1.65; }
  @media (max-width: 767px) {
    margin-bottom: ${t.space.lg};
    h1 { font-size: 24px; margin: 0; letter-spacing: -0.6px; }
  }
`;
export const EmptyState = styled.div`
  max-width: 660px; margin: auto; padding: ${t.space.xxl};
  border: 1px dashed ${t.color.border}; border-radius: ${t.radius.lg};
  color: ${t.color.muted};
`;
