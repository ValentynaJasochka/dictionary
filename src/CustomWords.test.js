import { fireEvent, render, screen, within, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { CUSTOM_WORDS_KEY, wordGroupKey } from './hooks/useCustomWords';

beforeEach(() => localStorage.clear());
afterEach(() => jest.restoreAllMocks());

const openEditor = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Додати слово' }));
  return screen.getByRole('form', { name: 'Нове слово' });
};
const fillRequired = (word = 'new expression', translation = 'новий вислів') => {
  fireEvent.change(screen.getByRole('textbox', { name: 'Слово' }), { target: { value: word } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Переклад', exact: true }), { target: { value: translation } });
};

test('opens a blank card, rejects empty/whitespace values and cancels without losing progress', async () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Наступна картка' }));
  const form = openEditor();
  expect(screen.getByRole('textbox', { name: 'Слово' })).toHaveFocus();
  within(form).getAllByRole('textbox').forEach(input => expect(input.value).toBe(''));
  expect(screen.getByRole('textbox', { name: 'Слово' })).toBeInvalid();
  fillRequired('   ', 'переклад');
  fireEvent.submit(form);
  expect(screen.getByRole('alert')).toHaveTextContent('Поля не можуть містити лише пробіли');
  expect(localStorage.getItem(CUSTOM_WORDS_KEY)).toBeNull();
  fireEvent.keyDown(screen.getByRole('textbox', { name: 'Слово' }), { key: 'Escape' });
  expect(screen.queryByRole('form')).toBeNull();
  await waitFor(() => expect(screen.getByRole('button', { name: 'Додати слово' })).toHaveFocus());
  expect(screen.getByRole('progressbar', { name: 'Позиція в наборі' })).toHaveAttribute('aria-valuenow', '2');
});

test('saves minimum fields in the selected topic/level, opens the new card and restores after remount', () => {
  const { unmount } = render(<App />);
  fireEvent.change(screen.getByLabelText('Тема', { selector: 'select' }), { target: { value: 'Їжа та напої' } });
  fireEvent.change(screen.getByLabelText('Рівень', { selector: 'select' }), { target: { value: 'B1' } });
  const before = Number(screen.getByRole('progressbar', { name: 'Позиція в наборі' }).getAttribute('aria-valuemax'));
  openEditor();
  fillRequired('  homemade granola  ', '  домашня гранола  ');
  fireEvent.click(screen.getByRole('button', { name: 'Зберегти слово' }));
  expect(screen.getByText('homemade granola')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Flip flashcard' })).toHaveFocus();
  expect(screen.getByRole('status')).toHaveTextContent('Слово додано');
  expect(screen.getByRole('progressbar', { name: 'Позиція в наборі' })).toHaveAttribute('aria-valuenow', String(before + 1));
  const saved = JSON.parse(localStorage.getItem(CUSTOM_WORDS_KEY));
  expect(saved[wordGroupKey('en', 'Їжа та напої', 'B1')][0]).toMatchObject({
    word: 'homemade granola', translate: 'домашня гранола', sentence: '', sentence_translate: '',
  });
  fireEvent.click(screen.getByRole('button', { name: 'Flip flashcard' }));
  expect(screen.getByText('домашня гранола')).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Рівень', { selector: 'select' }), { target: { value: 'A1' } });
  expect(screen.queryByText('homemade granola')).toBeNull();
  unmount();
  render(<App />);
  fireEvent.change(screen.getByLabelText('Тема', { selector: 'select' }), { target: { value: 'Їжа та напої' } });
  fireEvent.change(screen.getByLabelText('Рівень', { selector: 'select' }), { target: { value: 'B1' } });
  expect(screen.getByRole('progressbar', { name: 'Позиція в наборі' })).toHaveAttribute('aria-valuemax', String(before + 1));
  const level = within(screen.getByLabelText('Levels and folders')).getByRole('button', { name: 'B1', exact: true });
  expect(level).toHaveTextContent(String(before + 1));
});

test('saves optional examples and keeps an unsaved draft when browser storage fails', () => {
  render(<App />);
  const form = openEditor();
  fillRequired();
  fireEvent.change(screen.getByRole('textbox', { name: 'Речення зі словом' }), { target: { value: 'An example with a new expression.' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Переклад речення' }), { target: { value: 'Приклад із новим висловом.' } });
  const storage = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage full'); });
  fireEvent.submit(form);
  expect(screen.getByRole('alert')).toHaveTextContent('Не вдалося зберегти');
  expect(screen.getByRole('textbox', { name: 'Слово' })).toHaveValue('new expression');
  storage.mockRestore();
  fireEvent.submit(form);
  fireEvent.click(screen.getByRole('button', { name: 'Flip flashcard' }));
  expect(screen.getByText('Приклад із новим висловом.')).toBeTruthy();
});

test('ignores malformed saved data and does not offer vocabulary editing in quiz mode', () => {
  localStorage.setItem(CUSTOM_WORDS_KEY, '{broken');
  render(<App />);
  expect(screen.getByRole('button', { name: 'Додати слово' })).toBeTruthy();
  fireEvent.click(screen.getByLabelText('Ще'));
  fireEvent.click(screen.getByRole('button', { name: 'Quiz for interview' }));
  expect(screen.queryByRole('button', { name: 'Додати слово' })).toBeNull();
});
