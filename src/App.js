// import { Layout } from "./components/Layout";
// import { DictionaryEng, DictionaryPl} from './components/Dictionary'
// import { GlobalStyle } from "./GlobalStyle";
// import { Route, Routes } from "react-router-dom";


// function App() {
//   return (
//     <>
//   <Routes> 
//     <Route path='/' element={<Layout/>}>
//      <Route path='/english' element={<DictionaryEng/>}/>
//      <Route path='/polish' element={<DictionaryPl/>}/>
//     </Route>   
      
//     </Routes>
//     <GlobalStyle />
//     </>
//   );
// }

// export default App;
import { useState } from "react";
import { INITIAL_LANGUAGES } from "./data/languages";
import { WORDS } from "./data/words";
import { WORDS as QUIZ_DATA } from "./data/jsQuestions";
import { DictionaryPage } from "./pages/DictionaryPage";
import { GlobalStyle } from "./GlobalStyle";
import { useCustomWords } from './hooks/useCustomWords';
import { useLearnedWords } from './hooks/useLearnedWords';

export const App = () => {
  const { customWords, addWord } = useCustomWords();
  const { isWordLearned, setWordLearned } = useLearnedWords();
  const [languages, setLanguages] = useState(INITIAL_LANGUAGES);
  const [activeLanguage, setActiveLanguage] = useState("en");
  const [activeWords, setActiveWords] = useState([]);
  const [mode, setMode] = useState("dictionary");

  const addLanguage = () => {
    if (languages.length >= 5 || languages.some(language => language.id === 'de')) return;
    const newLang = { id: "de", label: "German" };
    setLanguages(prev => [...prev, newLang]);
  };

  return (
    <>
    <GlobalStyle />
    <DictionaryPage
      languages={languages}
      activeLanguage={activeLanguage}
      setActiveLanguage={setActiveLanguage}
      wordsData={WORDS}
      activeWords={activeWords}
      setActiveWords={setActiveWords}
      addLanguage={addLanguage}
      mode={mode}
      setMode={setMode}
      quizData={QUIZ_DATA}
      customWords={customWords}
      onAddWord={addWord}
      isWordLearned={isWordLearned}
      onSetWordLearned={setWordLearned}
    />
    </>
  );
};

