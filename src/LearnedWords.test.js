import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { LEARNED_WORDS_KEY, learnedWordKey } from './hooks/useLearnedWords';
import { CUSTOM_WORDS_KEY, wordGroupKey } from './hooks/useCustomWords';

beforeEach(() => localStorage.clear());
afterEach(() => jest.restoreAllMocks());
const position = () => screen.getByRole('progressbar', { name: 'Позиція в наборі' });
const card = () => screen.getByRole('button', { name: 'Flip flashcard' });
const mark = () => fireEvent.click(screen.getByRole('button', { name: 'Позначити як вивчене' }));
const filter = name => fireEvent.click(screen.getByRole('button', { name, exact: true }));

test('marks in place, groups learned words, preserves totals and restores status after remount', () => {
  const { unmount } = render(<App />);
  const total = position().getAttribute('aria-valuemax');
  const firstWord = card().textContent;
  mark();
  expect(card().textContent).toBe(firstWord);
  expect(position()).toHaveAttribute('aria-valuenow', '1');
  expect(position()).toHaveAttribute('aria-valuemax', total);
  expect(screen.getByRole('button', { name: 'Повернути до вивчення' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('progressbar', { name: 'Прогрес вивчення' })).toHaveAttribute('value', '1');
  filter('Вивчені');
  expect(position()).toHaveAttribute('aria-valuemax', '1');
  expect(card().textContent).toBe(firstWord);
  fireEvent.click(card());
  expect(card()).toHaveAttribute('aria-pressed', 'true');
  filter('Вчу');
  expect(position()).toHaveAttribute('aria-valuemax', String(Number(total) - 1));
  expect(card().textContent).not.toBe(firstWord);
  unmount();
  render(<App />);
  expect(screen.getByRole('button', { name: 'Повернути до вивчення' })).toBeTruthy();
  expect(position()).toHaveAttribute('aria-valuemax', total);
  filter('Вивчені');
  fireEvent.click(screen.getByRole('button', { name: 'Повернути до вивчення' }));
  expect(screen.getByRole('heading', { name: 'Поки немає вивчених слів' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Переглянути всі слова' })).toBeTruthy();
  expect(Object.keys(JSON.parse(localStorage.getItem(LEARNED_WORDS_KEY)))).toHaveLength(0);
  filter('Усі слова');
  expect(card().textContent).toBe(firstWord);
  expect(screen.getByRole('button', { name: 'Позначити як вивчене' })).toBeTruthy();
});

test('keeps progress separate for languages, topics and levels and resets the filter on group changes', () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Тема', { selector: 'select' }), { target: { value: 'Їжа та напої' } });
  mark(); filter('Вивчені');
  fireEvent.change(screen.getByLabelText('Рівень', { selector: 'select' }), { target: { value: 'B1' } });
  expect(screen.getByRole('button', { name: 'Усі слова' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('progressbar', { name: 'Прогрес вивчення' })).toHaveAttribute('value', '0');
  fireEvent.change(screen.getByLabelText('Тема', { selector: 'select' }), { target: { value: 'Тварини' } });
  expect(screen.getByRole('progressbar', { name: 'Прогрес вивчення' })).toHaveAttribute('value', '0');
  fireEvent.click(screen.getByRole('button', { name: 'Polish', exact: true }));
  expect(screen.getByRole('progressbar', { name: 'Прогрес вивчення' })).toHaveAttribute('value', '0');
});

test('tracks custom words and opens a newly added word even from an empty learned group', () => {
  render(<App />);
  filter('Вивчені');
  fireEvent.click(screen.getByRole('button', { name: 'Додати слово' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Слово' }), { target: { value: 'handmade' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Переклад', exact: true }), { target: { value: 'ручної роботи' } });
  fireEvent.click(screen.getByRole('button', { name: 'Зберегти слово' }));
  expect(card()).toHaveFocus();
  expect(within(card()).getByText('handmade')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Усі слова' })).toHaveAttribute('aria-pressed', 'true');
  mark(); filter('Вивчені');
  expect(within(card()).getByText('handmade')).toBeTruthy();
  expect(position()).toHaveAttribute('aria-valuemax', '1');
  expect(Object.keys(JSON.parse(localStorage.getItem(CUSTOM_WORDS_KEY)))).toHaveLength(1);
});

test('finishes the learning group without removing words and offers review', () => {
  // A small group also exercises clamping after the last visible card moves.
  const { DictionaryPage } = require('./pages/DictionaryPage');
  const { useLearnedWords } = require('./hooks/useLearnedWords');
  const words = [{ word: 'one', translate: 'один' }, { word: 'two', translate: 'два' }];
  const data = [{ language: 'en', topics: [{ name: 'Numbers', folders: [{ name: 'A1', words }] }] }];
  const Fixture = () => {
    const progress = useLearnedWords();
    return <DictionaryPage languages={[]} activeLanguage="en" wordsData={data} activeWords={words}
      setActiveWords={() => {}} mode="dictionary" quizData={[]}
      isWordLearned={progress.isWordLearned} onSetWordLearned={progress.setWordLearned} />;
  };
  render(<Fixture />);
  filter('Вчу');
  fireEvent.click(screen.getByRole('button', { name: 'Наступна картка' }));
  mark();
  expect(within(card()).getByText('one')).toBeTruthy();
  expect(position()).toHaveAttribute('aria-valuenow', '1');
  mark();
  expect(screen.getByRole('heading', { name: 'Усі слова цієї групи вивчено!' }).parentElement).toHaveFocus();
  fireEvent.click(screen.getByRole('button', { name: 'Повторити вивчені' }));
  expect(position()).toHaveAttribute('aria-valuemax', '2');
  filter('Усі слова');
  expect(position()).toHaveAttribute('aria-valuemax', '2');
});

test('handles storage failure without changing the visible status and tolerates corrupt progress', () => {
  localStorage.setItem(LEARNED_WORDS_KEY, '{broken');
  render(<App />);
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage unavailable'); });
  mark();
  expect(screen.getByRole('alert')).toHaveTextContent('Не вдалося зберегти статус');
  expect(screen.getByRole('button', { name: 'Позначити як вивчене' })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByRole('progressbar', { name: 'Прогрес вивчення' })).toHaveAttribute('value', '0');
});

test('uses stable meaning-aware identities rather than array indexes or example sentences', () => {
  const group = wordGroupKey('en', 'Numbers', 'A1');
  const word = { word: 'one', translate: 'один', sentence: 'One example.' };
  expect(learnedWordKey(group, word)).toBe(learnedWordKey(group, { ...word, sentence: 'Another example.' }));
  expect(learnedWordKey(group, word)).not.toBe(learnedWordKey(group, { ...word, translate: 'одиниця' }));
  expect(learnedWordKey(group, word)).not.toBe(learnedWordKey(wordGroupKey('en', 'Numbers', 'B1'), word));
});

test('does not add vocabulary grouping controls to interview questions', () => {
  render(<App />);
  fireEvent.click(screen.getByLabelText('Ще'));
  fireEvent.click(screen.getByRole('button', { name: 'Quiz for interview' }));
  expect(screen.queryByRole('group', { name: 'Групи слів' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Позначити як вивчене' })).toBeNull();
});
