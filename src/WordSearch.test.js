import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { CUSTOM_WORDS_KEY, wordGroupKey } from './hooks/useCustomWords';

beforeEach(() => localStorage.clear());

test('finds a custom word by translation, then opens its card in another group', () => {
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify({
    [wordGroupKey('en', 'Їжа', 'B1')]: [{ id: 'custom-test', word: 'winter granola', translate: 'зимова гранола' }],
  }));
  render(<App />);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: ' ЗИМОВА  ГРАНОЛА ' } });
  const results = within(screen.getByRole('list', { name: 'Search results' }));
  fireEvent.click(results.getByRole('button', { name: /winter granola.*Food.*B1/ }));
  expect(screen.getByLabelText('Topic', { selector: 'select' })).toHaveValue('Їжа');
  const card = screen.getByRole('button', { name: 'Flip flashcard' });
  expect(card).toHaveTextContent('winter granola');
  expect(card).toHaveFocus();
});

test('lists built-in matches and requires fresh confirmation after editing the draft', () => {
  render(<App />);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'apple' } });
  const results = within(screen.getByRole('list', { name: 'Search results' }));
  const apple = results.getAllByRole('button')[0];
  expect(apple).toHaveTextContent(/apple.*яблуко/i);
  fireEvent.click(apple);
  expect(screen.getByRole('button', { name: 'Flip flashcard' })).toHaveTextContent('apple');

  fireEvent.click(screen.getByRole('button', { name: 'Add word' }));
  const form = within(screen.getByRole('form', { name: 'New word' }));
  fireEvent.change(form.getByRole('textbox', { name: 'Word' }), { target: { value: ' APPLE ' } });
  const translate = form.getByRole('textbox', { name: 'Translation', exact: true });
  fireEvent.change(translate, { target: { value: 'інший переклад' } });
  const submit = () => fireEvent.click(form.getByRole('button', { name: 'Save word' }));
  submit();
  expect(form.getByRole('region', { name: 'Existing matches' })).toHaveTextContent(/apple.*яблуко.*Food/i);
  expect(localStorage.getItem(CUSTOM_WORDS_KEY)).toBeNull();
  fireEvent.change(translate, { target: { value: 'новий переклад' } });
  expect(form.queryByRole('button', { name: 'Save anyway' })).toBeNull();
  submit();
  fireEvent.click(form.getByRole('button', { name: 'Save anyway' }));
  expect(localStorage.getItem(CUSTOM_WORDS_KEY)).toContain('новий переклад');
});
