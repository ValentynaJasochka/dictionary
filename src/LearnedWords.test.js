import { render, fireEvent, readSaved, testAdapter } from "./testStorageHelpers";
import { screen, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { App } from './App';
import { LEARNED_WORDS_KEY, learnedWordKey } from './hooks/useLearnedWords';
import { CUSTOM_WORDS_KEY, wordGroupKey } from './hooks/useCustomWords';
beforeEach(() => localStorage.clear());
afterEach(() => jest.restoreAllMocks());
const position = () => screen.getByRole('progressbar', {
  name: 'Position in set'
});
const card = () => screen.getByRole('button', {
  name: 'Flip flashcard'
});
const mark = async () => await fireEvent.click(screen.getByRole('button', {
  name: 'Mark as learned'
}));
const filter = async name => await fireEvent.click(screen.getByRole('button', {
  name,
  exact: true
}));
test('marks in place, groups learned words, preserves totals and restores status after remount', async () => {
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
  const total = position().getAttribute('aria-valuemax');
  const firstWord = card().textContent;
  await mark();
  expect(card().textContent).toBe(firstWord);
  expect(position()).toHaveAttribute('aria-valuenow', '1');
  expect(position()).toHaveAttribute('aria-valuemax', total);
  expect(screen.getByRole('button', {
    name: 'Keep learning'
  })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('progressbar', {
    name: 'Learning progress'
  })).toHaveAttribute('value', '1');
  await filter('Learned');
  expect(position()).toHaveAttribute('aria-valuemax', '1');
  expect(card().textContent).toBe(firstWord);
  await fireEvent.click(card());
  expect(card()).toHaveAttribute('aria-pressed', 'true');
  await filter('Learning');
  expect(position()).toHaveAttribute('aria-valuemax', String(Number(total) - 1));
  expect(card().textContent).not.toBe(firstWord);
  unmount();
  await render(<App />);
  await fireEvent.change(screen.getByLabelText('Topic', {
    selector: 'select'
  }), {
    target: {
      value: 'Їжа'
    }
  });
  expect(screen.getByRole('button', {
    name: 'Keep learning'
  })).toBeTruthy();
  expect(position()).toHaveAttribute('aria-valuemax', total);
  await filter('Learned');
  await fireEvent.click(screen.getByRole('button', {
    name: 'Keep learning'
  }));
  expect(screen.getByRole('heading', {
    name: 'No learned words yet'
  })).toBeTruthy();
  expect(screen.getByRole('button', {
    name: 'View all words'
  })).toBeTruthy();
  expect(Object.keys(JSON.parse(await readSaved(LEARNED_WORDS_KEY)))).toHaveLength(0);
  await filter('All words');
  expect(card().textContent).toBe(firstWord);
  expect(screen.getByRole('button', {
    name: 'Mark as learned'
  })).toBeTruthy();
});
test('keeps progress separate for topics and levels and resets the filter on group changes', async () => {
  await render(<App />);
  await fireEvent.change(screen.getByLabelText('Topic', {
    selector: 'select'
  }), {
    target: {
      value: 'Їжа'
    }
  });
  await mark();
  await filter('Learned');
  await fireEvent.change(screen.getByLabelText('Level', {
    selector: 'select'
  }), {
    target: {
      value: 'B1'
    }
  });
  expect(screen.getByRole('button', {
    name: 'All words'
  })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('progressbar', {
    name: 'Learning progress'
  })).toHaveAttribute('value', '0');
  await fireEvent.change(screen.getByLabelText('Topic', {
    selector: 'select'
  }), {
    target: {
      value: 'Тварини'
    }
  });
  expect(screen.getByRole('progressbar', {
    name: 'Learning progress'
  })).toHaveAttribute('value', '0');
});
test('tracks custom words and opens a newly added word even from an empty learned group', async () => {
  await render(<App />);
  await filter('Learned');
  await fireEvent.click(screen.getByRole('button', {
    name: 'Add word'
  }));
  await fireEvent.change(screen.getByRole('textbox', {
    name: 'Word'
  }), {
    target: {
      value: 'handmade'
    }
  });
  await fireEvent.change(screen.getByRole('textbox', {
    name: 'Translation',
    exact: true
  }), {
    target: {
      value: 'ручної роботи'
    }
  });
  await fireEvent.click(screen.getByRole('button', {
    name: 'Save word'
  }));
  expect(card()).toHaveFocus();
  expect(within(card()).getByText('handmade')).toBeTruthy();
  expect(screen.getByRole('button', {
    name: 'All words'
  })).toHaveAttribute('aria-pressed', 'true');
  await mark();
  await filter('Learned');
  expect(within(card()).getByText('handmade')).toBeTruthy();
  expect(position()).toHaveAttribute('aria-valuemax', '1');
  expect(Object.keys(JSON.parse(await readSaved(CUSTOM_WORDS_KEY)))).toHaveLength(1);
});
test('finishes the learning group without removing words and offers review', async () => {
  // A small group also exercises clamping after the last visible card moves.
  const {
    DictionaryPage
  } = require('./pages/DictionaryPage');
  const {
    useLearnedWords
  } = require('./hooks/useLearnedWords');
  const words = [{
    word: 'one',
    translate: 'один'
  }, {
    word: 'two',
    translate: 'два'
  }];
  const topics = [{
    name: 'Числа',
    folders: [{
      name: 'A1',
      words
    }]
  }];
  const Fixture = () => {
    const progress = useLearnedWords();
    return <DictionaryPage topics={topics} activeWords={words} setActiveWords={() => {}} isWordLearned={progress.isWordLearned} onSetWordLearned={progress.setWordLearned} />;
  };
  await render(<Fixture />);
  await filter('Learning');
  await fireEvent.click(screen.getByRole('button', {
    name: 'Next card'
  }));
  await mark();
  expect(within(card()).getByText('one')).toBeTruthy();
  expect(position()).toHaveAttribute('aria-valuenow', '1');
  await mark();
  expect(screen.getByRole('region', {
    name: 'Word progress'
  })).toHaveFocus();
  await fireEvent.click(screen.getByRole('button', {
    name: 'Review learned'
  }));
  expect(position()).toHaveAttribute('aria-valuemax', '2');
  await filter('All words');
  expect(position()).toHaveAttribute('aria-valuemax', '2');
});
test('handles database failure without changing the visible status', async () => {
  localStorage.setItem(LEARNED_WORDS_KEY, '{}');
  await render(<App />);
  jest.spyOn(testAdapter, 'write').mockImplementation(() => {
    throw new Error('Storage unavailable');
  });
  await mark();
  expect(screen.getByRole('alert')).toHaveTextContent('Could not save your progress');
  expect(screen.getByRole('button', {
    name: 'Mark as learned'
  })).toHaveAttribute('aria-pressed', 'false');
  expect(screen.getByRole('progressbar', {
    name: 'Learning progress'
  })).toHaveAttribute('value', '0');
});
test('uses stable meaning-aware identities rather than array indexes or example sentences', () => {
  const group = wordGroupKey('en', 'Numbers', 'A1');
  const word = {
    word: 'one',
    translate: 'один',
    sentence: 'One example.'
  };
  expect(learnedWordKey(group, word)).toBe(learnedWordKey(group, {
    ...word,
    sentence: 'Another example.'
  }));
  expect(learnedWordKey(group, word)).not.toBe(learnedWordKey(group, {
    ...word,
    translate: 'одиниця'
  }));
  expect(learnedWordKey(group, word)).not.toBe(learnedWordKey(wordGroupKey('en', 'Numbers', 'B1'), word));
});

