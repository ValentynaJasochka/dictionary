import { useState } from 'react';
import { ENGLISH_TOPICS } from './data/english-topics';
import { DictionaryPage } from './pages/DictionaryPage';
import { GlobalStyle } from './GlobalStyle';
import { useCustomWords } from './hooks/useCustomWords';
import { useLearnedWords } from './hooks/useLearnedWords';

export const App = () => {
  const { customWords, addWord } = useCustomWords();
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
        isWordLearned={isWordLearned}
        onSetWordLearned={setWordLearned}
      />
    </>
  );
};
