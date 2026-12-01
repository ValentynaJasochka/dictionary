import { useEffect, useRef, useState } from 'react';
import { BookOpen, Plus, CircleHelp, Ellipsis } from 'lucide-react';
import { HeaderWrapper, Navigation, Brand, Languages, StyledLink, AddButton, HeaderActions, MoreWrapper, MoreButton, MorePanel } from './Header.styled';

export const Header = ({ languages, activeLanguage, onSelect, addLanguage, mode, onQuizSelect }) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const triggerRef = useRef(null);
  useEffect(() => {
    if (!moreOpen) return;
    const closeOutside = event => {
      if (!moreRef.current?.contains(event.target)) setMoreOpen(false);
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, [moreOpen]);
  return (
  <HeaderWrapper>
    <Navigation aria-label="Головна навігація">
      <Brand aria-label="Dictionary"><BookOpen size={23} strokeWidth={1.7} /><span>Dictionary</span></Brand>
      <Languages aria-label="Мова словника">
        {languages.map(lang => (
          <StyledLink key={lang.id} type="button" onClick={() => onSelect(lang.id)}
            $active={mode === 'dictionary' && activeLanguage === lang.id}
            aria-pressed={mode === 'dictionary' && activeLanguage === lang.id}>
            {lang.label}
          </StyledLink>
        ))}
      </Languages>
      <HeaderActions>
        <MoreWrapper ref={moreRef} onKeyDown={event => {
          if (event.key === 'Escape' && moreOpen) {
            event.preventDefault(); setMoreOpen(false); triggerRef.current?.focus();
          }
        }}>
          <MoreButton ref={triggerRef} type="button" aria-label="Ще" aria-expanded={moreOpen} aria-controls="header-more"
            onClick={() => setMoreOpen(value => !value)}><Ellipsis size={20} /></MoreButton>
          <MorePanel id="header-more" $open={moreOpen}>
            <StyledLink type="button" onClick={() => { onQuizSelect(); setMoreOpen(false); triggerRef.current?.focus(); }} $active={mode === 'quiz'} aria-pressed={mode === 'quiz'}>
              <CircleHelp size={18} /><span>Quiz for interview</span>
            </StyledLink>
          </MorePanel>
        </MoreWrapper>
        <AddButton type="button" onClick={addLanguage} disabled={languages.some(lang => lang.id === 'de') || languages.length >= 5} aria-label="Додати мову">
          <Plus size={18} /><span>Додати мову</span>
        </AddButton>
      </HeaderActions>
    </Navigation>
  </HeaderWrapper>
  );
};
