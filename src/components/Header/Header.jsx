import { BookOpen } from 'lucide-react';
import { HeaderWrapper, Navigation, Brand } from './Header.styled';

export const Header = () => (
  <HeaderWrapper>
    <Navigation aria-label="Головна навігація">
      <Brand>
        <BookOpen size={23} strokeWidth={1.7} aria-hidden="true" />
        <span>Англійський словник</span>
      </Brand>
    </Navigation>
  </HeaderWrapper>
);
