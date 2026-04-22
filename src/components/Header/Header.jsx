import { Tooltip } from "../Tooltip/Tooltip";
import { LanguageIcon, QuizIcon } from "../Icons/Icons";
import {
  HeaderWrapper,
  Navigation,
  StyledLink,
  AddButton,
  Divider
} from "./Header.styled";

export const Header = ({ languages, onSelect, addLanguage, mode, onQuizSelect }) => {
  return (
    <HeaderWrapper>
      <Navigation>
        {languages.map(lang => (
          <StyledLink
            key={lang.id}
            onClick={() => onSelect(lang.id)}
            active={mode === "dictionary"}
          >
            <LanguageIcon />
            {lang.label}
          </StyledLink>
        ))}

        <Tooltip text="Додати мову">
          <AddButton onClick={addLanguage}>+</AddButton>
        </Tooltip>

        <Divider />

        <StyledLink onClick={onQuizSelect} active={mode === "quiz"}>
          <QuizIcon />
          Quiz for interview
        </StyledLink>
      </Navigation>
    </HeaderWrapper>
  );
};
