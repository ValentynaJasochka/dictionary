import { render, fireEvent, readSaved } from "./testStorageHelpers";
import { screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { CUSTOM_WORDS_KEY, wordGroupKey } from './hooks/useCustomWords';
beforeEach(() => localStorage.clear());
test('finds a custom word by translation, then opens its card in another group', async () => {
  localStorage.setItem(CUSTOM_WORDS_KEY, JSON.stringify({
    [wordGroupKey('en', 'Їжа', 'B1')]: [{
      id: 'custom-test',
      word: 'winter granola',
      translate: 'зимова гранола'
    }]
  }));
  await render(<App />);
  await fireEvent.change(screen.getByRole('searchbox'), {
    target: {
      value: ' ЗИМОВА  ГРАНОЛА '
    }
  });
  const results = within(screen.getByRole('list', {
    name: 'Search results'
  }));
  await fireEvent.click(results.getByRole('button', {
    name: /winter granola.*Food.*B1/
  }));
  expect(screen.getByLabelText('Topic', {
    selector: 'select'
  })).toHaveValue('Їжа');
  const card = screen.getByRole('button', {
    name: 'Flip flashcard'
  });
  expect(card).toHaveTextContent('winter granola');
  expect(card).toHaveFocus();
});
test('lists built-in matches and requires fresh confirmation after editing the draft', async () => {
  await render(<App />);
  await fireEvent.change(screen.getByRole('searchbox'), {
    target: {
      value: 'apple'
    }
  });
  const results = within(screen.getByRole('list', {
    name: 'Search results'
  }));
  const apple = results.getAllByRole('button')[0];
  expect(apple).toHaveTextContent(/apple.*яблуко/i);
  await fireEvent.click(apple);
  expect(screen.getByRole('button', {
    name: 'Flip flashcard'
  })).toHaveTextContent('apple');
  await fireEvent.click(screen.getByRole('button', {
    name: 'Add word'
  }));
  const form = within(screen.getByRole('form', {
    name: 'New word'
  }));
  await fireEvent.change(form.getByRole('textbox', {
    name: 'Word'
  }), {
    target: {
      value: ' APPLE '
    }
  });
  const translate = form.getByRole('textbox', {
    name: 'Translation',
    exact: true
  });
  await fireEvent.change(translate, {
    target: {
      value: 'інший переклад'
    }
  });
  const submit = async () => await fireEvent.click(form.getByRole('button', {
    name: 'Save word'
  }));
  await submit();
  expect(form.getByRole('region', {
    name: 'Existing matches'
  })).toHaveTextContent(/apple.*яблуко.*Food/i);
  expect(await readSaved(CUSTOM_WORDS_KEY)).toBe('{}');
  await fireEvent.change(translate, {
    target: {
      value: 'новий переклад'
    }
  });
  expect(form.queryByRole('button', {
    name: 'Save anyway'
  })).toBeNull();
  await submit();
  await fireEvent.click(form.getByRole('button', {
    name: 'Save anyway'
  }));
  expect(await readSaved(CUSTOM_WORDS_KEY)).toContain('новий переклад');
});
