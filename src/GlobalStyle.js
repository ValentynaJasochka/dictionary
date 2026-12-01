import { createGlobalStyle } from 'styled-components';
import 'modern-normalize';
import '@fontsource-variable/inter';
import { tokens as t } from './designTokens';

export const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  body {
    margin: 0;
    background: ${t.color.background};
    color: ${t.color.text};
    font-family: 'Inter Variable', 'Segoe UI', system-ui, sans-serif;
    font-size: 15px;
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
  }
  button, input, select, textarea { font: inherit; }
  button { touch-action: manipulation; }
  :focus-visible { outline: 3px solid ${t.color.accent}; outline-offset: 4px; }
  svg { flex-shrink: 0; }
  img { max-width: 100%; }
  button:disabled { cursor: default; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { scroll-behavior: auto !important; }
  }
`;
