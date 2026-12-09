import { BackupControls } from '../BackupControls';
import { Plus } from 'lucide-react';
import { VocafoldMark } from './VocafoldMark';
import { HeaderWrapper, Navigation, Brand, AddButton } from './Header.styled';

export const Header = ({ onAddWord, addButtonRef }) => (
  <HeaderWrapper>
    <Navigation aria-label="Main navigation">
      <Brand aria-label="Vocafold — Make words yours.">
        <VocafoldMark />
        <span>vocafold</span><small>Make words yours.</small>
      </Brand>
      <BackupControls />
      {onAddWord && <AddButton type="button" ref={addButtonRef} onClick={onAddWord} aria-label="Add word"><Plus size={18} aria-hidden="true" /><span>Add word</span></AddButton>}
    </Navigation>
  </HeaderWrapper>
);
