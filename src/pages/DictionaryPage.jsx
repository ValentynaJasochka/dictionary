import { languageSettings } from '../config/languages';
import { useMemo, useRef, useState } from 'react';

import { WordEditor } from '../components/Cards/WordEditor';
import { WordSearch } from '../components/Cards/WordSearch';
import { createWordSearch } from '../data/wordSearch';
import { GroupToolbar } from '../components/Cards/WordEditor.styled';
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
const EMPTY_CUSTOM_WORDS = {};
const neverHidden = () => false;

export const DictionaryPage = ({
  topics,
  activeWords,
  setActiveWords,
  customWords = EMPTY_CUSTOM_WORDS,
  onAddWord,
  isWordHidden = neverHidden,
  onDeleteWord,
  isWordLearned,
  onSetWordLearned,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [focusWordId, setFocusWordId] = useState(null);
  const [focusEntry, setFocusEntry] = useState(null);
  const [notice, setNotice] = useState('');
  const addButtonRef = useRef(null);
  const visibleGroups = useMemo(() => {
    const groups = new Map();
    for (const topic of topics) {
      for (const folder of topic.folders) {
        const key = wordGroupKey(languageSettings.learningLanguage, topic.name, folder.name);
        const base = folder.words.filter(entry => !isWordHidden(key, entry));
        groups.set(key, [...base, ...(customWords[key] || EMPTY_WORDS)]);
      }
    }
    return groups;
  }, [topics, customWords, isWordHidden]);
  const search = useMemo(() => createWordSearch(topics, (topic, folder) =>
    visibleGroups.get(wordGroupKey(languageSettings.learningLanguage, topic.name, folder.name))), [topics, visibleGroups]);

  const selectedTopic = topics.find(topic =>
    topic.folders.some(folder => folder.words === activeWords)
  ) || topics[0];
  const selectedFolder = selectedTopic?.folders.find(folder =>
    folder.words === activeWords
  ) || selectedTopic?.folders[0];
  const baseWords = selectedFolder?.words || EMPTY_WORDS;
  const isGrammar = baseWords.some(entry => entry.kind === 'grammar');
  const groupKey = wordGroupKey(languageSettings.learningLanguage, selectedTopic?.name, selectedFolder?.name);
  const addedWords = customWords[groupKey] || EMPTY_WORDS;
  const displayedWords = visibleGroups.get(groupKey) || EMPTY_WORDS;
  const resetEditor = () => { setIsAdding(false); setFocusWordId(null); setFocusEntry(null); setNotice(''); };
  const handleSelectWords = words => { resetEditor(); setActiveWords(words); };
  const cancelAdding = () => {
    setIsAdding(false);
    requestAnimationFrame(() => addButtonRef.current?.focus());
  };
  const getFolderCount = (topic, folder) =>
    visibleGroups.get(wordGroupKey(languageSettings.learningLanguage, topic.name, folder.name)).length;
  const deleteWord = async entry => {
    await onDeleteWord(groupKey, entry, addedWords.includes(entry));
    setFocusWordId(null);
    setFocusEntry(null);
    setNotice('Word deleted');
  };

  return (
    <PageWrapper>
      <Header addButtonRef={addButtonRef} onAddWord={!isGrammar && selectedFolder ? () => { setNotice(''); setIsAdding(true); } : undefined} />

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
              {isGrammar && <PageHeading><h1>Grammar in phrases</h1></PageHeading>}
<div hidden={isAdding}>
                <WordSearch search={search} onSelect={({ folder, entry }) => {
                  handleSelectWords(folder.words);
                  setFocusEntry({ entry });
                }} />
              </div>
              {notice && !isAdding && <GroupToolbar><span role="status">{notice}</span></GroupToolbar>}
              {isAdding && <WordEditor
                key={groupKey} topicName={selectedTopic.name} folderName={selectedFolder.name}
                findDuplicates={word => search(word, { exact: true })}
                onCancel={cancelAdding} onSave={async fields => {
                  const id = await onAddWord(groupKey, fields);
                  setFocusEntry(null);
                  setFocusWordId(id);
                  setIsAdding(false);
                  setNotice('Word added to this group');
                }}
              />}
              {displayedWords.length > 0 && (
                <div hidden={isAdding}>
                  <Cards key={groupKey} words={displayedWords} isActive={!isAdding}
                    topicName={selectedTopic?.name} folderName={selectedFolder?.name}
                    focusWordId={focusWordId} focusEntry={focusEntry} groupKey={groupKey}
                    isWordLearned={isWordLearned} onSetWordLearned={onSetWordLearned}
                    onDeleteWord={onDeleteWord && deleteWord} />
                </div>
              )}
              {!isAdding && !displayedWords.length && <EmptyState>No words in this group yet.</EmptyState>}
            </ContentArea>
          </MainContent>
        </Layout>
      </Container>

    </PageWrapper>
  );
};

