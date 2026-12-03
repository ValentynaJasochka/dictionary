import { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Check, Undo2 } from 'lucide-react';
import { GrammarCard, CategorySelect } from './GrammarCard';
import { LearningOverview, LearningGroups, LearningSummary, LearningAction, LearningEmpty, LearningMessage } from './Learning.styled';
import {
  CardWrapper, Card, CardInner, CardFront, CardBack, NavButtons, Button,
  Word, Sentence, Label, CardHint, ProgressHeader, ProgressTrack, Example, Counter,
} from './Cards.styled';

const renderWithBreaks = (text = '') => String(text).split(/<br\s*\/?>/).map((part, i) => (
  <span key={i}>{part}<br /></span>
));

const notLearned = () => false;

export const Cards = ({ words, mode, topicName, folderName, focusWordId, groupKey,
  isWordLearned = notLearned, onSetWordLearned }) => {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [filter, setFilter] = useState('all');
  const [grammarCategory, setGrammarCategory] = useState('all');
  const [message, setMessage] = useState('');
  const [storageError, setStorageError] = useState('');
  const cardRef = useRef(null);
  const emptyRef = useRef(null);
  const isQuiz = mode === 'quiz';
  const isGrammar = !isQuiz && words.some(word => word.kind === 'grammar');
  const categories = useMemo(() => [...new Set(words.map(word => word.grammar?.category).filter(Boolean))], [words]);
  const categoryWords = useMemo(() => !isGrammar || grammarCategory === 'all' ? words :
    words.filter(word => word.grammar?.category === grammarCategory), [words, isGrammar, grammarCategory]);
  const canTrack = !isQuiz && typeof onSetWordLearned === 'function';
  const learned = useMemo(() => canTrack ? categoryWords.filter(word => isWordLearned(groupKey, word)) : [],
    [categoryWords, groupKey, isWordLearned, canTrack]);
  const visibleWords = useMemo(() => !canTrack || filter === 'all' ? categoryWords : filter === 'learned' ? learned :
    categoryWords.filter(word => !isWordLearned(groupKey, word)), [categoryWords, filter, learned, canTrack, groupKey, isWordLearned]);
  const currentIndex = Math.max(0, Math.min(index, visibleWords.length - 1));
  const current = visibleWords[currentIndex] || {};
  const currentLearned = canTrack && isWordLearned(groupKey, current);
  useEffect(() => {
    const addedIndex = focusWordId ? words.findIndex(word => word.id === focusWordId) : -1;
    setIndex(addedIndex >= 0 ? addedIndex : 0);
    setFlipped(false);
    setGrammarCategory('all');
    if (addedIndex >= 0) { setFilter('all'); cardRef.current?.focus(); }
  }, [words, focusWordId]);
  useEffect(() => {
    if (focusWordId && filter === 'all') cardRef.current?.focus();
  }, [focusWordId, filter, words]);
  useEffect(() => {
    if (canTrack && filter !== 'all' && !visibleWords.length) emptyRef.current?.focus();
  }, [canTrack, filter, visibleWords.length]);
  const selectFilter = value => {
    setFilter(value); setIndex(0); setFlipped(false); setMessage(''); setStorageError('');
  };
  const navigate = delta => {
    setIndex(Math.max(0, Math.min(visibleWords.length - 1, currentIndex + delta)));
    setFlipped(false);
    setMessage('');
  };
  if (!words.length) return null;
  return (
    <CardWrapper onKeyDown={event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          event.target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"], [data-learning-controls]')) return;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault(); navigate(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
      {isGrammar && <CategorySelect data-learning-controls>
        Розділ граматики
        <select value={grammarCategory} onChange={event => {
          setGrammarCategory(event.target.value); setIndex(0); setFlipped(false); setMessage(''); setStorageError('');
        }}>
          <option value="all">Усі розділи</option>
          {categories.map(category => <option key={category} value={category}>{category}</option>)}
        </select>
      </CategorySelect>}
      {canTrack && <LearningOverview data-learning-controls>
        <LearningGroups role="group" aria-label={isGrammar ? 'Групи уроків' : 'Групи слів'}>
          {[
            { value: 'all', label: 'Усі', name: isGrammar ? 'Усі уроки' : 'Усі слова', count: categoryWords.length },
            { value: 'learning', label: 'Вчу', name: 'Вчу', count: categoryWords.length - learned.length },
            { value: 'learned', label: 'Вивчені', name: 'Вивчені', count: learned.length },
          ].map(item => <button key={item.value} type="button" aria-label={item.name}
            aria-pressed={filter === item.value} onClick={() => selectFilter(item.value)}>
            {item.label}<span aria-hidden="true">{item.count}</span>
          </button>)}
        </LearningGroups>
        <LearningSummary>
          <span>Вивчено {learned.length} із {categoryWords.length} {isGrammar ? 'уроків' : 'слів'}</span>
          <progress aria-label="Прогрес вивчення" max={categoryWords.length} value={learned.length} />
        </LearningSummary>
      </LearningOverview>}
      {!visibleWords.length ? <LearningEmpty ref={emptyRef} tabIndex={-1} role="region"
        aria-label={isGrammar ? 'Результати вивчення уроків' : 'Результати вивчення слів'}>
        <h2>{isGrammar ? (filter === 'learned' ? 'Поки немає вивчених уроків' : 'Усі уроки цього розділу вивчено!') :
          (filter === 'learned' ? 'Поки немає вивчених слів' : 'Усі слова цієї групи вивчено!')}</h2>
        <p>{isGrammar ? 'Позначайте опрацьовані уроки як вивчені. Вони залишаються доступними для повторення.' :
          (filter === 'learned' ? 'Позначайте знайомі слова на картках — вони з’являться тут.' : 'Слова залишаються в цій темі та рівні. Їх можна повторити у вкладці «Вивчені».')}</p>
        <button type="button" onClick={() => selectFilter(filter === 'learned' ? 'all' : 'learned')}>
          {filter === 'learned' ? (isGrammar ? 'Переглянути всі уроки' : 'Переглянути всі слова') : 'Повторити вивчені'}
        </button>
      </LearningEmpty> : <>
      <ProgressHeader>
        <span>{folderName && <Label as="span">{folderName}</Label>}<span>{topicName}</span></span>
        <Counter aria-live="polite">{currentIndex + 1} із {visibleWords.length}</Counter>
      </ProgressHeader>
      <ProgressTrack role="progressbar" aria-label="Позиція в наборі" aria-valuemin={0} aria-valuemax={visibleWords.length} aria-valuenow={currentIndex + 1}>
        <span style={{ width: `${((currentIndex + 1) / visibleWords.length) * 100}%` }} />
      </ProgressTrack>
      {current.kind === 'grammar' ? <GrammarCard entry={current} lessonRef={cardRef}
        key={`${filter}-${grammarCategory}-${current.id}`} /> : <Card ref={cardRef} type="button" onClick={() => setFlipped(value => !value)}
        aria-label="Flip flashcard" aria-pressed={flipped}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault(); setFlipped(value => !value);
          }
        }}>
        <CardInner $flipped={flipped}>
          <CardFront key={`front-${filter}-${currentIndex}`} aria-hidden={flipped}>
            <Label>{isQuiz ? 'Запитання' : (current.partOfSpeech || 'Англійське слово')}</Label>
            <Word $quiz={isQuiz} $long={(current.word || '').length > 18}>{isQuiz ? current.question : current.word}</Word>
            {!isQuiz && current.transcription && <Sentence>{current.transcription}</Sentence>}
            <Sentence $center>{isQuiz ? renderWithBreaks(current['clever answer']) : current.sentence}</Sentence>
            <CardHint><RotateCw size={14} />{isQuiz ? 'Натисніть, щоб побачити свою відповідь' : 'Натисніть, щоб відкрити переклад'}</CardHint>
          </CardFront>
          <CardBack key={`back-${filter}-${currentIndex}`} aria-hidden={!flipped}>
            <Label>{isQuiz ? 'My answer' : 'Переклад'}</Label>
            {isQuiz ? <Sentence>{renderWithBreaks(current['my answer'])}</Sentence> : <>
              <Word $translation>{current.translate || 'Переклад ще не додано'}</Word>
              {(current.sentence || current.sentence_translate) && <Example>
                {current.sentence && <Sentence>{current.sentence}</Sentence>}
                {current.sentence_translate && <Sentence $muted>{current.sentence_translate}</Sentence>}
              </Example>}
            </>}
            <CardHint><RotateCw size={14} />Натисніть, щоб повернути картку</CardHint>
          </CardBack>
        </CardInner>
      </Card>}
      {canTrack && <LearningAction>
        <span>{currentLearned ? <><Check size={16} aria-hidden="true" />Вивчено</> : 'Ще вчу'}</span>
        <button type="button" aria-pressed={currentLearned}
          aria-label={currentLearned ? 'Повернути до вивчення' : 'Позначити як вивчене'}
          onClick={() => {
            try {
              onSetWordLearned(groupKey, current, !currentLearned);
              setStorageError('');
              setMessage(currentLearned ? `«${current.word}» повернуто до вивчення` : `«${current.word}» позначено як вивчене`);
              setFlipped(false);
            } catch {
              setStorageError('Не вдалося зберегти статус у браузері. Спробуйте ще раз.');
              setMessage('');
            }
          }}>
          {currentLearned ? <Undo2 size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
          {currentLearned ? 'Повернути до вивчення' : 'Позначити як вивчене'}
        </button>
      </LearningAction>}
      <NavButtons aria-label="Перехід між картками">
        <Button type="button" onClick={() => navigate(-1)} disabled={currentIndex === 0} aria-label="Попередня картка"><ArrowLeft size={20} /></Button>
        <Counter>{currentIndex + 1} із {visibleWords.length}</Counter>
        <Button type="button" onClick={() => navigate(1)} disabled={currentIndex === visibleWords.length - 1} aria-label="Наступна картка"><ArrowRight size={20} /></Button>
      </NavButtons>
      {!isGrammar && <CardHint as="p" $outside>Натисніть на картку або пробіл, щоб перевернути</CardHint>}
      </>}
      {message && <LearningMessage role="status">{message}</LearningMessage>}
      {storageError && <LearningMessage role="alert">{storageError}</LearningMessage>}
    </CardWrapper>
  );
};
