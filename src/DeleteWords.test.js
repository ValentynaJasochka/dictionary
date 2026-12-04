import { fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { CUSTOM_WORDS_KEY, wordGroupKey } from './hooks/useCustomWords';

beforeEach(() => localStorage.clear());
afterEach(() => jest.restoreAllMocks());

const search = value => fireEvent.change(screen.getByRole('searchbox'), { target: { value } });
const confirmDelete = () => fireEvent.click(screen.getByRole('button', { name: 'Confirm deletion' }));

test('confirms and persists deletion of a built-in card and omits it from duplicate checks', () => {
  const { unmount } = render(<App />);
  search('apple');
  fireEvent.click(within(screen.getByRole('list', { name: 'Search results' }))
    .getByRole('button', { name: /^apple — яблуко/ }));
  const count = screen.getByRole('progressbar', { name: 'Position in set' });
  const previousTotal = Number(count.getAttribute('aria-valuemax'));
  const openDelete = () => fireEvent.click(screen.getByRole('button', { name: 'Delete word' }));
  openDelete();
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(count).toHaveAttribute('aria-valuemax', String(previousTotal));
  openDelete();
  confirmDelete();
  expect(count).toHaveAttribute('aria-valuemax', String(previousTotal - 1));
  unmount();
  render(<App />);
  search('apple');
  expect(screen.queryByRole('button', { name: /^apple — яблуко/ })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Add word' }));
  fireEvent.change(screen.getByRole('textbox', { name: 'Word' }), { target: { value: 'apple' } });
  fireEvent.change(screen.getByRole('textbox', { name: 'Translation', exact: true }), { target: { value: 'яблуко' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save word' }));
  expect(screen.queryByRole('button', { name: 'Save anyway' })).toBeNull();
  expect(localStorage.getItem(CUSTOM_WORDS_KEY)).toContain('apple');
});

test('keeps a custom card if storage fails and removes it on retry', () => {
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify({
    [wordGroupKey('en', 'Їжа', 'B1')]: [{ id: 'to-delete', word: 'winter granola', translate: 'зимова гранола' }],
  }));
  render(<App />);
  search('winter granola');
  fireEvent.click(screen.getByRole('button', { name: /^winter granola —/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete word' }));
  const failure = jest.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => { throw new Error('full'); });
  confirmDelete();
  expect(screen.getByRole('alert')).toHaveTextContent('Could not delete this word');
  expect(localStorage.getItem(CUSTOM_WORDS_KEY)).toContain('winter granola');
  failure.mockRestore();
  confirmDelete();
  expect(JSON.parse(localStorage.getItem(CUSTOM_WORDS_KEY))).toEqual({});
  search('winter granola');
  expect(screen.getByText('No matches found.')).toBeVisible();
});
