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
import { DictionaryPage } from "./pages/DictionaryPage";

export const App = () => {
  const [languages, setLanguages] = useState(INITIAL_LANGUAGES);
  const [activeLanguage, setActiveLanguage] = useState("en");
  const [activeWords, setActiveWords] = useState([]);

  const addLanguage = () => {
    if (languages.length >= 5) return;
    const newLang = { id: "de", label: "German" }; // тимчасово
    setLanguages(prev => [...prev, newLang]);
  };

  return (
    <DictionaryPage
      languages={languages}
      activeLanguage={activeLanguage}
      setActiveLanguage={setActiveLanguage}
      wordsData={WORDS}
      activeWords={activeWords}
      setActiveWords={setActiveWords}
      addLanguage={addLanguage}
    />
  );
};

