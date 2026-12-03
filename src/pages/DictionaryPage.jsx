import { useMemo, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { WordEditor } from '../components/Cards/WordEditor';
import { ActionButton, GroupToolbar } from '../components/Cards/WordEditor.styled';
import { wordGroupKey } from '../hooks/useCustomWords';
import { topicDescription } from '../data/topicNames';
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
  topics,
  activeWords,
  setActiveWords,
  customWords = {},
  onAddWord,
  isWordLearned,
  onSetWordLearned,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [focusWordId, setFocusWordId] = useState(null);
  const [notice, setNotice] = useState('');
  const addButtonRef = useRef(null);

  const selectedTopic = topics.find(topic =>
    topic.folders.some(folder => folder.words === activeWords)
  ) || topics[0];
  const selectedFolder = selectedTopic?.folders.find(folder =>
    folder.words === activeWords
  ) || selectedTopic?.folders[0];
  const baseWords = selectedFolder?.words || EMPTY_WORDS;
  const isGrammar = baseWords.some(entry => entry.kind === 'grammar');
  const groupKey = wordGroupKey('en', selectedTopic?.name, selectedFolder?.name);
  const addedWords = customWords[groupKey] || EMPTY_WORDS;
  const displayedWords = useMemo(() => addedWords.length ? [...baseWords, ...addedWords] : baseWords, [baseWords, addedWords]);
  const resetEditor = () => { setIsAdding(false); setFocusWordId(null); setNotice(''); };
  const handleSelectWords = words => { resetEditor(); setActiveWords(words); };
  const cancelAdding = () => {
    setIsAdding(false);
    requestAnimationFrame(() => addButtonRef.current?.focus());
  };
  const getFolderCount = (topic, folder) => folder.words.length +
    (customWords[wordGroupKey('en', topic.name, folder.name)] || EMPTY_WORDS).length;

  return (
    <PageWrapper>
      <Header />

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
                <h1>{isGrammar ? 'Граматика у фразах' : 'Навчальні картки'}</h1>
                <p>{topicDescription(selectedTopic?.name)}</p>
              </PageHeading>
              {selectedFolder && !isAdding && <GroupToolbar>
                <span>{notice ? <span role="status">{notice}</span> : `${selectedTopic.name} · ${selectedFolder.name}`}</span>
                {!isGrammar && <ActionButton type="button" ref={addButtonRef} onClick={() => { setNotice(''); setIsAdding(true); }}>
                  <Plus size={16} aria-hidden="true" />Додати слово
                </ActionButton>}
              </GroupToolbar>}
              {isAdding && <WordEditor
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
                  <Cards key={groupKey} words={displayedWords}
                    topicName={selectedTopic?.name} folderName={selectedFolder?.name}
                    focusWordId={focusWordId} groupKey={groupKey}
                    isWordLearned={isWordLearned} onSetWordLearned={onSetWordLearned} />
                </div>
              )}
              {!isAdding && !displayedWords.length && <EmptyState>У цій групі ще немає слів.</EmptyState>}
            </ContentArea>
          </MainContent>
        </Layout>
      </Container>

    </PageWrapper>
  );
};
