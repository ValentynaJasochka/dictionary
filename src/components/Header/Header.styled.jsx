import styled from "styled-components";

export const HeaderWrapper = styled.header`
  background-color: #e5e7eb;
  border-bottom: 1px solid #d1d5db;
`;

export const Navigation = styled.nav`
  display: flex;
  align-items: center;
  justify-content:center;
  gap: 20px;
  height: 64px;
`;

export const StyledLink = styled.button`
  background: none;
  border: none;
  font-size: 18px;
  font-weight: 600;
  color: ${({ active }) => (active ? "#2563eb" : "#111827")};
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  border-bottom: 2px solid ${({ active }) => (active ? "#2563eb" : "transparent")};
  padding-bottom: 2px;

  &:hover,
  &:focus {
    opacity: 0.7;
  }
`;

export const Divider = styled.div`
  width: 1px;
  height: 28px;
  background: #d1d5db;
  margin: 0 4px;
`;

export const AddButton = styled.button`
  margin-left: auto;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px dashed #6b7280;
  background: transparent;
  font-size: 20px;
  cursor: pointer;
`;
