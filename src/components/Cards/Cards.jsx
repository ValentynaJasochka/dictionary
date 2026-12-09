import { useAndroidBack } from '../../mobile/backNavigation';
import { PronunciationButton } from './PronunciationButton';
import { languageSettings } from '../../config/languages';
import { topicLabel } from '../../data/topicNames';
import { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Check, Undo2, Trash2 } from 'lucide-react';
import { GrammarCard, CategorySelect } from './GrammarCard';
import { LearningOverview, LearningGroups, LearningSummary, LearningAction, LearningEmpty, LearningMessage } from './Learning.styled';
import { ActionButton, Actions } from './WordEditor.styled';
import {
  CardWrapper, Card, CardInner, CardFront, CardBack, NavButtons, Button,
  Word, Sentence, Label, CardHint, ProgressHeader, ProgressTrack, Example, Counter,
  CardShell,
} from './Cards.styled';

const renderWithBreaks = (text = '') => String(text).split(/<br\s*\/?>/).map((part, i) => (
  <span key={i}>{part}<br /></span>
));

const notLearned = () => false;

export const Cards = ({ words, mode, topicName, folderName, focusWordId, focusEntry, groupKey,
  isWordLearned = notLearned, onSetWordLearned, onDeleteWord, isActive = true }) => {
  const savingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [filter, setFilter] = useState('all');
  const [grammarCategory, setGrammarCategory] = useState('all');
  const [message, setMessage] = useState('');
  const [storageError, setStorageError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const deleteRef = useRef(null);
  const cancelDeleteRef = useRef(null);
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
  const canDelete = !isQuiz && current.kind !== 'grammar' && Boolean(onDeleteWord);
  useEffect(() => {
    const targetIndex = focusEntry ? words.indexOf(focusEntry.entry) :
      focusWordId ? words.findIndex(word => word.id === focusWordId) : -1;
    if (targetIndex >= 0) setIndex(targetIndex);
    setFlipped(false);
    setGrammarCategory('all');
    if (targetIndex >= 0) { setFilter('all'); cardRef.current?.focus(); }
  }, [words, focusWordId, focusEntry]);
  useEffect(() => {
    if (deleteTarget) cancelDeleteRef.current?.focus();
  }, [deleteTarget]);
  useEffect(() => {
    if ((focusWordId || focusEntry) && filter === 'all') cardRef.current?.focus();
  }, [focusWordId, focusEntry, filter, words]);
  useEffect(() => {
    if (canTrack && filter !== 'all' && !visibleWords.length) emptyRef.current?.focus();
  }, [canTrack, filter, visibleWords.length]);
  const selectFilter = value => {
    if (savingRef.current) return;
    setFilter(value); setIndex(0); setFlipped(false); setMessage(''); setStorageError('');
    setDeleteTarget(null);
  };
  const navigate = delta => {
    if (savingRef.current) return;
    setIndex(Math.max(0, Math.min(visibleWords.length - 1, currentIndex + delta)));
    setFlipped(false);
    setMessage('');
    setDeleteTarget(null);
  };
  useAndroidBack(() => {
    if (!savingRef.current) { setDeleteTarget(null); requestAnimationFrame(() => deleteRef.current?.focus()); }
    return true;
  }, isActive && Boolean(deleteTarget), 90);
  useAndroidBack(() => { setFlipped(false); return true; }, isActive && flipped, 20);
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
        Grammar section
        <select value={grammarCategory} onChange={event => {
          setGrammarCategory(event.target.value); setIndex(0); setFlipped(false); setMessage(''); setStorageError('');
        }}>
          <option value="all">All sections</option>
          {categories.map(category => <option key={category} value={category}>{category}</option>)}
        </select>
      </CategorySelect>}
      {canTrack && <LearningOverview data-learning-controls>
        <LearningGroups role="group" aria-label={isGrammar ? 'Lesson groups' : 'Word groups'}>
          {[
            { value: 'all', label: 'All', name: isGrammar ? 'All lessons' : 'All words', count: categoryWords.length },
            { value: 'learning', label: 'Learning', name: 'Learning', count: categoryWords.length - learned.length },
            { value: 'learned', label: 'Learned', name: 'Learned', count: learned.length },
          ].map(item => <button key={item.value} type="button" aria-label={item.name}
            aria-pressed={filter === item.value} onClick={() => selectFilter(item.value)}>
            {item.label}<span aria-hidden="true">{item.count}</span>
          </button>)}
        </LearningGroups>

      </LearningOverview>}
      {!visibleWords.length ? <LearningEmpty ref={emptyRef} tabIndex={-1} role="region"
        aria-label={isGrammar ? 'Lesson progress' : 'Word progress'}>
        <h2>{isGrammar ? (filter === 'learned' ? 'No learned lessons yet' : 'All lessons learned!') :
          (filter === 'learned' ? 'No learned words yet' : 'All words learned!')}</h2>
        <p>{isGrammar ? 'Mark completed lessons as learned. You can still review them.' :
          (filter === 'learned' ? 'Mark words as learned to see them here.' : 'Your words stay in this topic and level. Review them in the Learned tab.')}</p>
        <button type="button" onClick={() => selectFilter(filter === 'learned' ? 'all' : 'learned')}>
          {filter === 'learned' ? (isGrammar ? 'View all lessons' : 'View all words') : 'Review learned'}
        </button>
      </LearningEmpty> : <>
      <ProgressHeader>
        <span>{folderName && <Label as="span">{folderName}</Label>}<span>{topicLabel(topicName)}</span></span>
        <Counter aria-live="polite">{currentIndex + 1} of {visibleWords.length}</Counter>
      </ProgressHeader>
      <ProgressTrack role="progressbar" aria-label="Position in set" aria-valuemin={0} aria-valuemax={visibleWords.length} aria-valuenow={currentIndex + 1}>
        <span style={{ width: `${((currentIndex + 1) / visibleWords.length) * 100}%` }} />
      </ProgressTrack>
      {current.kind === 'grammar' ? <GrammarCard entry={current} lessonRef={cardRef}
        key={`${filter}-${grammarCategory}-${current.id}`} /> : <CardShell><Card ref={cardRef} type="button" onClick={() => setFlipped(value => !value)}
        aria-label="Flip flashcard" aria-pressed={flipped}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault(); setFlipped(value => !value);
          }
        }}>
        <CardInner $flipped={flipped}>
          <CardFront key={`front-${filter}-${currentIndex}`} aria-hidden={flipped}>
            <Label>{isQuiz ? 'Question' : (current.partOfSpeech || 'English word')}</Label>
            <Word $quiz={isQuiz} $long={(current.word || '').length > 18}>{isQuiz ? current.question : current.word}</Word>
            {!isQuiz && current.transcription && <Sentence>{current.transcription}</Sentence>}
            <Sentence $center>{isQuiz ? renderWithBreaks(current['clever answer']) : current.sentence}</Sentence>
            <CardHint><RotateCw size={14} />{isQuiz ? 'Tap to see your answer' : 'Tap to see the translation'}</CardHint>
          </CardFront>
          <CardBack key={`back-${filter}-${currentIndex}`} aria-hidden={!flipped}>
            <Label>{isQuiz ? 'My answer' : 'Translation'}</Label>
            {isQuiz ? <Sentence>{renderWithBreaks(current['my answer'])}</Sentence> : <>
              <Word lang={languageSettings.translationLanguage} $translation>{current.translate || 'No translation yet'}</Word>
              {(current.sentence || current.sentence_translate) && <Example>
                {current.sentence && <Sentence>{current.sentence}</Sentence>}
                {current.sentence_translate && <Sentence lang={languageSettings.translationLanguage} $muted>{current.sentence_translate}</Sentence>}
              </Example>}
            </>}
            <CardHint><RotateCw size={14} />Tap to flip back</CardHint>
          </CardBack>
        </CardInner>
      </Card>
      {!isQuiz && !flipped && current.word && <PronunciationButton text={current.word} />}
      </CardShell>}
      {(canTrack || canDelete) && <LearningAction data-learning-controls>
        {canTrack && <span>{currentLearned ? <><Check size={16} aria-hidden="true" />Learned</> : 'Learning'}</span>}
        <div>
          {canTrack && <button type="button" aria-pressed={currentLearned}
            aria-label={currentLearned ? 'Keep learning' : 'Mark as learned'}
            disabled={saving} onClick={async () => {
              if (savingRef.current) return;
              savingRef.current = true; setSaving(true);
              try {
                await onSetWordLearned(groupKey, current, !currentLearned);
                setStorageError('');
                setMessage(currentLearned ? `«${current.word}» moved back to learning` : `«${current.word}» marked as learned`);
                setFlipped(false);
              } catch {
                setStorageError('Could not save your progress. Please try again.');
                setMessage('');
              } finally { savingRef.current = false; setSaving(false); }
            }}>
            {currentLearned ? <Undo2 size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}
            {currentLearned ? 'Keep learning' : 'Mark as learned'}
          </button>}
          {canDelete && <button type="button" ref={deleteRef} aria-label="Delete word"
            title="Delete word" disabled={saving} aria-expanded={deleteTarget === current} onClick={() => {
              setStorageError('');
              setDeleteTarget(current);
            }}>
            <Trash2 size={16} aria-hidden="true" />
          </button>}
        </div>
      </LearningAction>}
      {canDelete && deleteTarget === current && (
          <section aria-label="Confirm deletion" data-learning-controls onKeyDown={event => {
            if (!savingRef.current && event.key === 'Escape') {
              event.preventDefault();
              setDeleteTarget(null);
              requestAnimationFrame(() => deleteRef.current?.focus());
            }
          }}>
            <LearningMessage>Delete “{current.word}” from this group?</LearningMessage>
            <Actions>
              <ActionButton type="button" ref={cancelDeleteRef} disabled={saving} onClick={() => {
                setDeleteTarget(null);
                requestAnimationFrame(() => deleteRef.current?.focus());
              }}>Cancel</ActionButton>
              <ActionButton type="button" $primary disabled={saving} onClick={async () => {
                if (savingRef.current) return;
                savingRef.current = true; setSaving(true);
                try {
                  await onDeleteWord(current);
                  setStorageError('');
                  setMessage('');
                  setDeleteTarget(null);
                  requestAnimationFrame(() => cardRef.current?.focus());
                } catch {
                  setStorageError('Could not delete this word. Please try again.');
                } finally { savingRef.current = false; setSaving(false); }
              }}>Confirm deletion</ActionButton>
            </Actions>
          </section>
      )}
      <NavButtons aria-label="Card navigation">
        <Button type="button" onClick={() => navigate(-1)} disabled={saving || currentIndex === 0} aria-label="Previous card"><ArrowLeft size={20} /></Button>
        <Counter>{currentIndex + 1} of {visibleWords.length}</Counter>
        <Button type="button" onClick={() => navigate(1)} disabled={saving || currentIndex === visibleWords.length - 1} aria-label="Next card"><ArrowRight size={20} /></Button>
      </NavButtons>
      {!isGrammar && <CardHint as="p" $outside>Tap the card or press Space to flip</CardHint>}
      </>}
      {canTrack && <>
        <LearningSummary>
          <span>Learned {learned.length} of {categoryWords.length} {isGrammar ? 'lessons' : 'words'}</span>
          <progress aria-label="Learning progress" max={categoryWords.length} value={learned.length} />
        </LearningSummary>
      </>}
      {message && <LearningMessage role="status">{message}</LearningMessage>}
      {storageError && <LearningMessage role="alert">{storageError}</LearningMessage>}
    </CardWrapper>
  );
};
