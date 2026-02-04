import styled from "styled-components";

export const PageWrapper = styled.div`
  min-height: 100vh;
  background-color: #f3f4f6;
`;

export const Container = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
`;

export const Layout = styled.div`
  display: flex;
  min-height: calc(100vh - 64px);

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

export const MainContent = styled.main`
  display: flex;
  flex: 1;
  background-color: #f9fafb;
`;

export const ContentArea = styled.section`
  flex: 1;
  padding: 24px;
`;
