import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { ENGLISH_TOPICS } from './data/english-topics';
import catalog from './data/topicCatalog.json';
import { canonicalGroupKey, canonicalTopicName } from './data/topicNames';
import { CUSTOM_WORDS_KEY } from './hooks/useCustomWords';
import { LEARNED_WORDS_KEY } from './hooks/useLearnedWords';

beforeEach(() => localStorage.clear());

test('uses short, unique topic names with descriptions and a single economic topic', () => {
  const names = ENGLISH_TOPICS.map(topic => topic.name);
  expect(new Set(names).size).toBe(33);
  expect(names.slice().sort()).toEqual(catalog.map(topic => topic.name).sort());
  names.forEach(name => expect(name).not.toMatch(/(?:^|\s)(та|і|й)(?:\s|$)/u));
  const economy = ENGLISH_TOPICS.find(topic => topic.name === 'Економіка');
  const entries = economy.folders.flatMap(folder => folder.words);
  expect(entries).toHaveLength(55);
  expect(new Set(entries.map(entry => entry.word.toLowerCase())).size).toBe(entries.length);
  expect(entries.map(entry => entry.word)).toEqual(expect.arrayContaining(['currency', 'loan', 'advert', 'business', 'run a business']));
  expect(canonicalTopicName('Мистецтво, культура та кіно')).toBe('Культура');
  expect(catalog.find(topic => topic.name === 'Культура').description).toContain('Кіно');
  expect(canonicalGroupKey('invalid group')).toBe('invalid group');
});

test('keeps custom words and learned statuses from both former economic topics after merging', () => {
  const oldFinance = JSON.stringify(['en', 'Фінанси та валюти', 'A2']);
  const oldBusiness = JSON.stringify(['en', 'Бізнес та реклама', 'A2']);
  const newKey = JSON.stringify(['en', 'Економіка', 'A2']);
  const financeWord = { id: 'legacy-finance', word: 'savings goal', translate: 'мета заощаджень' };
  const businessWord = { id: 'legacy-business', word: 'small enterprise', translate: 'мале підприємство' };
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify({
    [oldFinance]: [financeWord], [oldBusiness]: [businessWord], [newKey]: [financeWord],
  }));
  localStorage.setItem(LEARNED_WORDS_KEY, JSON.stringify({
    [JSON.stringify([oldFinance, financeWord.id])]: true,
    [JSON.stringify([oldBusiness, businessWord.id])]: true,
  }));
  render(<App />);
  fireEvent.change(screen.getByLabelText('Тема', { selector: 'select' }), { target: { value: 'Економіка' } });
  fireEvent.change(screen.getByLabelText('Рівень', { selector: 'select' }), { target: { value: 'A2' } });
  expect(screen.getByText('Вивчено 2 із 5 слів')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Вивчені', exact: true }));
  expect(screen.getByRole('progressbar', { name: 'Позиція в наборі' })).toHaveAttribute('aria-valuemax', '2');
  expect(screen.getByText('savings goal')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Наступна картка' }));
  expect(screen.getByText('small enterprise')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Повернути до вивчення' }));
  const progress = JSON.parse(localStorage.getItem(LEARNED_WORDS_KEY));
  expect(progress[JSON.stringify([newKey, financeWord.id])]).toBe(true);
  expect(progress[JSON.stringify([oldFinance, financeWord.id])]).toBeUndefined();
  fireEvent.click(screen.getByRole('button', { name: 'Додати слово' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Слово' }), { target: { value: 'budget plan' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Переклад', exact: true }), { target: { value: 'бюджетний план' } });
  fireEvent.click(screen.getByRole('button', { name: 'Зберегти слово' }));
  const custom = JSON.parse(localStorage.getItem(CUSTOM_WORDS_KEY));
  expect(custom[newKey]).toHaveLength(3);
  expect(custom[oldFinance]).toBeUndefined();
  expect(custom[oldBusiness]).toBeUndefined();
});
