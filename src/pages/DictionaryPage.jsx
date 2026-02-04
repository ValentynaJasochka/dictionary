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
}) => {
  const languageData = wordsData.find(
    item => item.language === activeLanguage
  );

  return (
    <PageWrapper>
      <Header
        languages={languages}
        onSelect={setActiveLanguage}
        addLanguage={addLanguage}
      />

      <Container>
        <Layout>
          <MainContent>
            <Sidebar
              topics={languageData?.topics || []}
              onSelectWords={setActiveWords}
            />

            <ContentArea>
              {activeWords.length > 0 && (
                <Cards words={activeWords} />
              )}
            </ContentArea>
          </MainContent>
        </Layout>
      </Container>
    </PageWrapper>
  );
};
