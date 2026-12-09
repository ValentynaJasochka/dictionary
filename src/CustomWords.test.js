import { render, fireEvent, readSaved, testAdapter } from "./testStorageHelpers";
import { screen, within, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { CUSTOM_WORDS_KEY, wordGroupKey } from './hooks/useCustomWords';
beforeEach(() => localStorage.clear());
afterEach(() => jest.restoreAllMocks());
const openEditor = async () => {
  await fireEvent.click(screen.getByRole('button', {
    name: 'Add word'
  }));
  return screen.getByRole('form', {
    name: 'New word'
  });
};
const fillRequired = async (word = 'new expression', translation = 'новий вислів') => {
  await fireEvent.change(screen.getByRole('textbox', {
    name: 'Word'
  }), {
    target: {
      value: word
    }
  });
  await fireEvent.change(screen.getByRole('textbox', {
    name: 'Translation',
    exact: true
  }), {
    target: {
      value: translation
    }
  });
};
test('opens a blank card, rejects empty/whitespace values and cancels without losing progress', async () => {
  await render(<App />);
  await fireEvent.change(screen.getByLabelText('Topic', {
    selector: 'select'
  }), {
    target: {
      value: 'Їжа'
    }
  });
  await fireEvent.click(screen.getByRole('button', {
    name: 'Next card'
  }));
  const form = await openEditor();
  expect(screen.getByRole('textbox', {
    name: 'Word'
  })).toHaveFocus();
  within(form).getAllByRole('textbox').forEach(input => expect(input.value).toBe(''));
  expect(screen.getByRole('textbox', {
    name: 'Word'
  })).toBeInvalid();
  await fillRequired('   ', 'переклад');
  await fireEvent.submit(form);
  expect(screen.getByRole('alert')).toHaveTextContent('Spaces alone are not enough');
  expect(await readSaved(CUSTOM_WORDS_KEY)).toBe('{}');
  await fireEvent.keyDown(screen.getByRole('textbox', {
    name: 'Word'
  }), {
    key: 'Escape'
  });
  expect(screen.queryByRole('form')).toBeNull();
  await waitFor(() => expect(screen.getByRole('button', {
    name: 'Add word'
  })).toHaveFocus());
  expect(screen.getByRole('progressbar', {
    name: 'Position in set'
  })).toHaveAttribute('aria-valuenow', '2');
});
test('saves minimum fields in the selected topic/level, opens the new card and restores after remount', async () => {
  const {
    unmount
  } = await render(<App />);
  await fireEvent.change(screen.getByLabelText('Topic', {
    selector: 'select'
  }), {
    target: {
      value: 'Їжа'
    }
  });
  await fireEvent.change(screen.getByLabelText('Level', {
    selector: 'select'
  }), {
    target: {
      value: 'B1'
    }
  });
  const before = Number(screen.getByRole('progressbar', {
    name: 'Position in set'
  }).getAttribute('aria-valuemax'));
  await openEditor();
  await fillRequired('  homemade granola  ', '  домашня гранола  ');
  await fireEvent.click(screen.getByRole('button', {
    name: 'Save word'
  }));
  expect(screen.getByText('homemade granola')).toBeTruthy();
  expect(screen.getByRole('button', {
    name: 'Flip flashcard'
  })).toHaveFocus();
  expect(screen.getByRole('status')).toHaveTextContent('Word added');
  expect(screen.getByRole('progressbar', {
    name: 'Position in set'
  })).toHaveAttribute('aria-valuenow', String(before + 1));
  const saved = JSON.parse(await readSaved(CUSTOM_WORDS_KEY));
  expect(saved[wordGroupKey('en', 'Їжа', 'B1')][0]).toMatchObject({
    word: 'homemade granola',
    translate: 'домашня гранола',
    sentence: '',
    sentence_translate: ''
  });
  await fireEvent.click(screen.getByRole('button', {
    name: 'Flip flashcard'
  }));
  expect(screen.getByText('домашня гранола')).toBeTruthy();
  await fireEvent.change(screen.getByLabelText('Level', {
    selector: 'select'
  }), {
    target: {
      value: 'A1'
    }
  });
  expect(screen.queryByText('homemade granola')).toBeNull();
  unmount();
  await render(<App />);
  await fireEvent.change(screen.getByLabelText('Topic', {
    selector: 'select'
  }), {
    target: {
      value: 'Їжа'
    }
  });
  await fireEvent.change(screen.getByLabelText('Level', {
    selector: 'select'
  }), {
    target: {
      value: 'B1'
    }
  });
  expect(screen.getByRole('progressbar', {
    name: 'Position in set'
  })).toHaveAttribute('aria-valuemax', String(before + 1));
  const level = within(screen.getByLabelText('Levels and folders')).getByRole('button', {
    name: 'B1',
    exact: true
  });
  expect(level).toHaveTextContent(String(before + 1));
});
test('saves optional examples and keeps an unsaved draft when browser storage fails', async () => {
  await render(<App />);
  const form = await openEditor();
  await fillRequired();
  await fireEvent.change(screen.getByRole('textbox', {
    name: 'Example sentence'
  }), {
    target: {
      value: 'An example with a new expression.'
    }
  });
  await fireEvent.change(screen.getByRole('textbox', {
    name: 'Sentence translation'
  }), {
    target: {
      value: 'Приклад із новим висловом.'
    }
  });
  const storage = jest.spyOn(testAdapter, 'write').mockImplementation(() => {
    throw new Error('Storage full');
  });
  await fireEvent.submit(form);
  expect(screen.getByRole('alert')).toHaveTextContent('Could not save');
  expect(screen.getByRole('textbox', {
    name: 'Word'
  })).toHaveValue('new expression');
  storage.mockRestore();
  await fireEvent.submit(form);
  await fireEvent.click(screen.getByRole('button', {
    name: 'Flip flashcard'
  }));
  expect(screen.getByText('Приклад із новим висловом.')).toBeTruthy();
});
test('opens an empty legacy card map', async () => {
  localStorage.setItem(CUSTOM_WORDS_KEY, '{}');
  await render(<App />);
  expect(screen.getByRole('button', {
    name: 'Add word'
  })).toBeTruthy();
});

