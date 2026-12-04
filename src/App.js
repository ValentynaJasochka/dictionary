import { languageSettings } from './config/languages';
import { useEffect, useState } from 'react';
import { ENGLISH_TOPICS } from './data/english-topics';
import { DictionaryPage } from './pages/DictionaryPage';
import { GlobalStyle } from './GlobalStyle';
import { useCustomWords } from './hooks/useCustomWords';
import { useLearnedWords } from './hooks/useLearnedWords';
import { useHiddenWords } from './hooks/useHiddenWords';

export const App = () => {
  useEffect(() => { document.documentElement.lang = languageSettings.interfaceLanguage; }, []);
  const { customWords, addWord, removeWord } = useCustomWords();
  const { isWordHidden, hideWord } = useHiddenWords();
  const { isWordLearned, setWordLearned } = useLearnedWords();
  const [activeWords, setActiveWords] = useState([]);

  return (
    <>
      <GlobalStyle />
      <DictionaryPage
        topics={ENGLISH_TOPICS}
        activeWords={activeWords}
        setActiveWords={setActiveWords}
        customWords={customWords}
        onAddWord={addWord}
        isWordHidden={isWordHidden}
        onDeleteWord={(groupKey, entry, isCustom) => {
          if (isCustom) removeWord(groupKey, entry.id);
          else hideWord(groupKey, entry);
        }}
        isWordLearned={isWordLearned}
        onSetWordLearned={setWordLearned}
      />
    </>
  );
};
