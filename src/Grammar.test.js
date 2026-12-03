import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Cards } from './components/Cards/Cards';
import { App } from './App';
import grammar from './data/english-topics/граматика.json';
import learning from './data/english-topics/освіта.json';
import law from './data/english-topics/суспільство.json';

const lessons = grammar.folders.flatMap(folder => folder.words);
const beginner = grammar.folders.find(folder => folder.name === 'A1').words;

beforeEach(() => localStorage.clear());

test('replaces every original grammar term with an explained construction or appropriate vocabulary', () => {
  const { terms, relocated } = require('../scripts/grammar-source-terms.json');
  const covered = new Set(lessons.flatMap(entry => entry.grammar.covers));
  expect(terms.filter(term => !covered.has(term) && !Object.values(relocated).flat().includes(term))).toEqual([]);
  expect(lessons).toHaveLength(75);
  expect(new Set(lessons.map(entry => entry.id)).size).toBe(lessons.length);
  lessons.forEach(entry => {
    expect(entry.kind).toBe('grammar');
    expect(entry.grammar.rule.length).toBeGreaterThan(45);
    expect(entry.grammar.pattern.trim()).not.toBe('');
    expect(entry.grammar.phrase.trim()).not.toBe('');
    expect(entry.grammar.exercise.prompt).toContain('___');
    const { options, answer, explanation } = entry.grammar.exercise;
    expect(new Set(options).size).toBe(options.length);
    expect(options).toContain(answer);
    expect(explanation.length).toBeGreaterThan(25);
  });
  const learningWords = learning.folders.flatMap(folder => folder.words.map(entry => entry.word));
  const lawWords = law.folders.flatMap(folder => folder.words.map(entry => entry.word));
  expect(learningWords).toEqual(expect.arrayContaining(relocated['Освіта']));
  expect(lawWords).toEqual(expect.arrayContaining(relocated['Суспільство']));
});

test('shows a rule, phrase and practice with feedback, and resets the exercise on navigation', () => {
  render(<Cards words={beginner} mode="dictionary" topicName="Граматика" folderName="A1" />);
  expect(screen.getByRole('heading', { name: 'a / an: перша згадка' })).toBeVisible();
  expect(screen.getByText(/Вибір залежить від наступного звука/)).toBeVisible();
  expect(screen.getByText('an old bike')).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Flip flashcard' })).not.toBeInTheDocument();
  const check = screen.getByRole('button', { name: 'Перевірити відповідь' });
  expect(check).toBeDisabled();
  fireEvent.keyDown(screen.getByRole('radio', { name: 'an' }), { key: 'ArrowRight' });
  expect(screen.getByRole('heading', { name: 'a / an: перша згадка' })).toBeVisible();
  fireEvent.click(screen.getByRole('radio', { name: 'a' }));
  fireEvent.click(check);
  expect(screen.getByRole('status')).toHaveTextContent('Правильна відповідь: an');
  expect(screen.getByRole('status')).toHaveTextContent('голосного звука');
  fireEvent.click(screen.getByRole('button', { name: 'Спробувати ще раз' }));
  fireEvent.click(screen.getByRole('radio', { name: 'an' }));
  fireEvent.click(screen.getByRole('button', { name: 'Перевірити відповідь' }));
  expect(screen.getByRole('status')).toHaveTextContent('Правильно!');
  fireEvent.click(screen.getByRole('button', { name: 'Наступна картка' }));
  expect(screen.getByRole('heading', { name: 'the: уже відомий предмет' })).toBeVisible();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Перевірити відповідь' })).toBeDisabled();
});

test('filters grammar by section, tracks lessons, and resets sections when changing levels', () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Тема', { selector: 'select' }), { target: { value: 'Граматика' } });
  fireEvent.change(screen.getByLabelText('Рівень', { selector: 'select' }), { target: { value: 'A1' } });
  expect(screen.getByRole('heading', { name: 'Граматика у фразах' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Додати слово' })).not.toBeInTheDocument();
  fireEvent.change(screen.getByRole('combobox', { name: 'Розділ граматики' }), { target: { value: 'Артиклі' } });
  expect(screen.getByText('Вивчено 0 із 2 уроків')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Позначити як вивчене' }));
  expect(screen.getByText('Вивчено 1 із 2 уроків')).toBeVisible();
  fireEvent.click(within(screen.getByRole('group', { name: 'Групи уроків' })).getByRole('button', { name: 'Вивчені' }));
  expect(screen.getByRole('heading', { name: 'a / an: перша згадка' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Усі уроки' }));
  fireEvent.change(screen.getByRole('combobox', { name: 'Розділ граматики' }), { target: { value: 'Займенники' } });
  expect(screen.getByRole('heading', { name: 'I / he / they: хто виконує дію' })).toBeVisible();
  fireEvent.change(screen.getByLabelText('Рівень', { selector: 'select' }), { target: { value: 'A2' } });
  expect(screen.getByRole('combobox', { name: 'Розділ граматики' })).toHaveValue('all');
  expect(screen.getByRole('heading', { name: 'Без артикля: загальне значення' })).toBeVisible();
  fireEvent.change(screen.getByLabelText('Тема', { selector: 'select' }), { target: { value: 'Їжа' } });
  expect(screen.getByRole('button', { name: 'Додати слово' })).toBeVisible();
  expect(screen.getByRole('button', { name: 'Flip flashcard' })).toBeVisible();
});
