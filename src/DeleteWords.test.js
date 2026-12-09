import { render, fireEvent, readSaved, testAdapter } from "./testStorageHelpers";
import { screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { CUSTOM_WORDS_KEY, wordGroupKey } from './hooks/useCustomWords';
beforeEach(() => localStorage.clear());
afterEach(() => jest.restoreAllMocks());
const search = async value => await fireEvent.change(screen.getByRole('searchbox'), {
  target: {
    value
  }
});
const confirmDelete = async () => await fireEvent.click(screen.getByRole('button', {
  name: 'Confirm deletion'
}));
test('confirms and persists deletion of a built-in card and omits it from duplicate checks', async () => {
  const {
    unmount
  } = await render(<App />);
  await search('apple');
  await fireEvent.click(within(screen.getByRole('list', {
    name: 'Search results'
  })).getByRole('button', {
    name: /^apple — яблуко/
  }));
  const count = screen.getByRole('progressbar', {
    name: 'Position in set'
  });
  const previousTotal = Number(count.getAttribute('aria-valuemax'));
  const openDelete = async () => await fireEvent.click(screen.getByRole('button', {
    name: 'Delete word'
  }));
  await openDelete();
  await fireEvent.click(screen.getByRole('button', {
    name: 'Cancel'
  }));
  expect(count).toHaveAttribute('aria-valuemax', String(previousTotal));
  await openDelete();
  await confirmDelete();
  expect(count).toHaveAttribute('aria-valuemax', String(previousTotal - 1));
  unmount();
  await render(<App />);
  await search('apple');
  expect(screen.queryByRole('button', {
    name: /^apple — яблуко/
  })).toBeNull();
  await fireEvent.click(screen.getByRole('button', {
    name: 'Add word'
  }));
  await fireEvent.change(screen.getByRole('textbox', {
    name: 'Word'
  }), {
    target: {
      value: 'apple'
    }
  });
  await fireEvent.change(screen.getByRole('textbox', {
    name: 'Translation',
    exact: true
  }), {
    target: {
      value: 'яблуко'
    }
  });
  await fireEvent.click(screen.getByRole('button', {
    name: 'Save word'
  }));
  expect(screen.queryByRole('button', {
    name: 'Save anyway'
  })).toBeNull();
  expect(await readSaved(CUSTOM_WORDS_KEY)).toContain('apple');
});
test('keeps a custom card if storage fails and removes it on retry', async () => {
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify({
    [wordGroupKey('en', 'Їжа', 'B1')]: [{
      id: 'to-delete',
      word: 'winter granola',
      translate: 'зимова гранола'
    }]
  }));
  await render(<App />);
  await search('winter granola');
  await fireEvent.click(screen.getByRole('button', {
    name: /^winter granola —/
  }));
  await fireEvent.click(screen.getByRole('button', {
    name: 'Delete word'
  }));
  const failure = jest.spyOn(testAdapter, 'write').mockImplementationOnce(() => {
    throw new Error('full');
  });
  await confirmDelete();
  expect(screen.getByRole('alert')).toHaveTextContent('Could not delete this word');
  expect(await readSaved(CUSTOM_WORDS_KEY)).toContain('winter granola');
  failure.mockRestore();
  await confirmDelete();
  expect(JSON.parse(await readSaved(CUSTOM_WORDS_KEY))).toEqual({});
  await search('winter granola');
  expect(screen.getByText('No matches found.')).toBeVisible();
});
