import { Header } from "../components/Header/Header";
import { Sidebar } from "../components/Sidebar/Sidebar";
import { Cards } from "../components/Cards/Cards";
import {
  PageWrapper,
  Container,
  Layout,
  MainContent,
  ContentArea
} from "./DictionaryPage.styled";

export const DictionaryPage = ({
  languages,
  activeLanguage,
  setActiveLanguage,
  wordsData,
  activeWords,
  setActiveWords,
  addLanguage,
  mode,
  setMode,
  quizData,
}) => {
  const languageData = wordsData.find(
    item => item.language === activeLanguage
  );

  const topics =
    mode === "quiz"
      ? quizData[0]?.topics || []
      : languageData?.topics || [];

  const handleModeSwitch = (newMode) => {
    setMode(newMode);
    setActiveWords([]);
  };

  return (
    <PageWrapper>
      <Header
        languages={languages}
        onSelect={(id) => { handleModeSwitch("dictionary"); setActiveLanguage(id); }}
        addLanguage={addLanguage}
        mode={mode}
        onQuizSelect={() => handleModeSwitch("quiz")}
      />

      <Container>
        <Layout>
          <MainContent>
            <Sidebar
              topics={topics}
              onSelectWords={setActiveWords}
            />

            <ContentArea>
              {activeWords.length > 0 && (
                <Cards words={activeWords} mode={mode} />
              )}
            </ContentArea>
          </MainContent>
        </Layout>
      </Container>

    </PageWrapper>
  );
};
