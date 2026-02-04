import { Tooltip } from "../Tooltip/Tooltip";
import { LanguageIcon } from "../Icons/Icons";
import {
  HeaderWrapper,
  Navigation,
  StyledLink,
  AddButton
} from "./Header.styled";

export const Header = ({ languages, onSelect, addLanguage }) => {
  return (
    <HeaderWrapper>
      <Navigation>
        {languages.map(lang => (
          <StyledLink
            key={lang.id}
            onClick={() => onSelect(lang.id)}
          >
            <LanguageIcon />
            {lang.label}
          </StyledLink>
        ))}

        <Tooltip text="Додати мову">
          <AddButton onClick={addLanguage}>+</AddButton>
        </Tooltip>
      </Navigation>
    </HeaderWrapper>
  );
};
