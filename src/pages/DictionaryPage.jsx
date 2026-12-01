import { useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { WordEditor } from '../components/Cards/WordEditor';
import { ActionButton, GroupToolbar } from '../components/Cards/WordEditor.styled';
import { wordGroupKey } from '../hooks/useCustomWords';
import { Header } from "../components/Header/Header";
import { Sidebar } from "../components/Sidebar/Sidebar";
import { Cards } from "../components/Cards/Cards";
import {
  PageWrapper,
  Container,
  Layout,
  MainContent,
  ContentArea,
  PageHeading,
  EmptyState
} from "./DictionaryPage.styled";

const EMPTY_WORDS = [];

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
  customWords = {},
  onAddWord,
  isWordLearned,
  onSetWordLearned,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [focusWordId, setFocusWordId] = useState(null);
  const [notice, setNotice] = useState('');
  const addButtonRef = useRef(null);
  const languageData = wordsData.find(
    item => item.language === activeLanguage
  );

  const topics =
    mode === "quiz"
      ? quizData[0]?.topics || []
      : languageData?.topics || [];

  const selectedTopic = topics.find(topic =>
    topic.folders.some(folder => (folder.words || folder.questions) === activeWords)
  ) || topics[0];
  const selectedFolder = selectedTopic?.folders.find(folder =>
    (folder.words || folder.questions) === activeWords
  ) || selectedTopic?.folders[0];
  const baseWords = selectedFolder?.words || selectedFolder?.questions || EMPTY_WORDS;
  const groupKey = wordGroupKey(activeLanguage, selectedTopic?.name, selectedFolder?.name);
  const addedWords = mode === 'dictionary' ? customWords[groupKey] || EMPTY_WORDS : EMPTY_WORDS;
  const displayedWords = useMemo(() => addedWords.length ? [...baseWords, ...addedWords] : baseWords, [baseWords, addedWords]);
  const resetEditor = () => { setIsAdding(false); setFocusWordId(null); setNotice(''); };
  const handleSelectWords = words => { resetEditor(); setActiveWords(words); };
  const cancelAdding = () => {
    setIsAdding(false);
    requestAnimationFrame(() => addButtonRef.current?.focus());
  };
  const getFolderCount = (topic, folder) => (folder.words || folder.questions || []).length +
    (mode === 'dictionary' ? (customWords[wordGroupKey(activeLanguage, topic.name, folder.name)] || []).length : 0);

  const handleModeSwitch = (newMode) => {
    resetEditor();
    setMode(newMode);
    setActiveWords([]);
  };

  return (
    <PageWrapper>
      <Header
        languages={languages}
        activeLanguage={activeLanguage}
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
              selectedTopic={selectedTopic}
              selectedFolder={selectedFolder}
              onSelectWords={handleSelectWords}
              getFolderCount={getFolderCount}
            />

            <ContentArea>
              <PageHeading>
                <h1>{mode === 'quiz' ? 'Підготовка до співбесіди' : 'Навчальні картки'}</h1>
              </PageHeading>
              {mode === 'dictionary' && selectedFolder && !isAdding && <GroupToolbar>
                <span>{notice ? <span role="status">{notice}</span> : `${selectedTopic.name} · ${selectedFolder.name}`}</span>
                <ActionButton type="button" ref={addButtonRef} onClick={() => { setNotice(''); setIsAdding(true); }}>
                  <Plus size={16} aria-hidden="true" />Додати слово
                </ActionButton>
              </GroupToolbar>}
              {isAdding && mode === 'dictionary' && <WordEditor
                key={groupKey} topicName={selectedTopic.name} folderName={selectedFolder.name}
                onCancel={cancelAdding} onSave={fields => {
                  const id = onAddWord(groupKey, fields);
                  setFocusWordId(id);
                  setIsAdding(false);
                  setNotice('Слово додано до цієї групи');
                }}
              />}
              {displayedWords.length > 0 && (
                <div hidden={isAdding}>
                  <Cards key={`${mode}:${groupKey}`} words={displayedWords} mode={mode}
                    topicName={selectedTopic?.name} folderName={selectedFolder?.name}
                    focusWordId={focusWordId} groupKey={groupKey}
                    isWordLearned={isWordLearned} onSetWordLearned={onSetWordLearned} />
                </div>
              )}
              {!isAdding && !displayedWords.length && <EmptyState>У цій мові ще немає слів. Оберіть іншу мову або набір.</EmptyState>}
            </ContentArea>
          </MainContent>
        </Layout>
      </Container>

    </PageWrapper>
  );
};
