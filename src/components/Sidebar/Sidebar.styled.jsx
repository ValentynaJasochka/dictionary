import styled from "styled-components";

export const SidebarWrapper = styled.aside`
  width: 260px;
  background-color: #f3f4f6;
  border-right: 1px solid #e5e7eb;
  padding: 24px;

  @media (max-width: 768px) {
    width: 100%;
    border-right: none;
    border-bottom: 1px solid #e5e7eb;
  }
`;

export const Topic = styled.div`
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 16px;
  cursor: pointer;
`;

export const Folder = styled.div`
  margin-left: 20px;
  margin-bottom: 12px;
  font-size: 15px;
  cursor: pointer;

  &:hover {
    opacity: 0.7;
  }
`;
